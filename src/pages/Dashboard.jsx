import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { Button, Input, Loader, Modal, ToastContainer, useToast } from "../components/ui/index.js";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Dashboard.css";

const TONES = ["premium", "traditional", "health-focused"];

export default function Dashboard() {
  const { seller, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toasts, showToast, dismissToast } = useToast();
  const [descriptions, setDescriptions] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [searchQ, setSearchQ]           = useState("");
  const [filterTone, setFilterTone]     = useState("");

  // Redirect to login if there's no session once auth has finished restoring.
  useEffect(() => {
    if (!authLoading && !seller) navigate("/login");
  }, [authLoading, seller, navigate]);

  // Signup redirects here with { justSignedUp: true } in router state (since
  // its own page — and ToastContainer — unmounts the instant it navigates
  // away, a toast fired there would never actually be seen). Show it here
  // instead, once, then clear the state so refreshing or navigating back
  // doesn't re-trigger it.
  useEffect(() => {
    if (location.state?.justSignedUp) {
      showToast("Account created — welcome to ProductScribe!", "success");
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDescriptions = useCallback(async () => {
    if (!seller) return;
    setLoading(true);
    try {
      let result;
      if (searchQ.trim()) {
        result = await api.searchDescriptions(searchQ.trim());
      } else {
        result = await api.listDescriptions(filterTone || undefined);
      }
      setDescriptions(result.data);
    } catch (err) {
      showToast(err.message || "Failed to load descriptions", "error");
    } finally {
      setLoading(false);
    }
  }, [seller, searchQ, filterTone, showToast]);

  useEffect(() => { fetchDescriptions(); }, [fetchDescriptions]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId]   = useState(null); // null = creating, otherwise the _id being edited
  const [form, setForm]             = useState({ productName:"", category:"", tone:"premium", price:"", keyIngredients:"", weight:"", features:"", rawNotes:"" });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving]         = useState(false);

  // AI preview state — separate from `form` because it's not a form field,
  // it's a generated result the seller can accept (by saving) or ignore.
  const [aiDescription, setAiDescription] = useState("");
  const [aiLoading, setAiLoading]         = useState(false);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setFormErrors((e) => ({ ...e, [key]: "" }));
    // Any field that feeds the prompt changing means an existing AI preview
    // no longer matches what was asked for — clear it rather than let it go
    // stale and get saved alongside details it doesn't actually describe.
    if (["productName", "keyIngredients", "weight", "features", "rawNotes"].includes(key) && aiDescription) {
      setAiDescription("");
    }
  }

  function validateForm() {
    const errs = {};
    if (!form.productName.trim())     errs.productName    = "Product name is required";
    if (!form.keyIngredients.trim())  errs.keyIngredients = "Key ingredients are required";
    if (!form.weight.trim())          errs.weight         = "Weight / pack size is required";
    if (!form.features.trim())        errs.features       = "A brief feature list is required";
    return errs;
  }

  function closeCreateModal() {
    setCreateOpen(false);
    setEditingId(null);
    setForm({ productName:"", category:"", tone:"premium", price:"", keyIngredients:"", weight:"", features:"", rawNotes:"" });
    setFormErrors({});
    setAiDescription("");
  }

  function handleEdit(desc) {
    setEditingId(desc._id);
    setForm({
      productName: desc.productName || "",
      category: desc.category || "",
      tone: desc.tone || "premium",
      price: desc.price || "",
      keyIngredients: desc.keyIngredients || "",
      weight: desc.weight || "",
      features: desc.features || "",
      rawNotes: desc.rawNotes || "",
    });
    // Prefill with the existing saved description so it's visible and
    // editable right away, same box the "Generate with Gemini" preview uses.
    setAiDescription(desc.generatedDescription || "");
    setFormErrors({});
    setCreateOpen(true);
  }

  async function handleGenerateWithAI() {
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setAiLoading(true);
    try {
      const result = await api.generateWithGemini(form);
      setAiDescription(result.data.generatedDescription);
    } catch (err) {
      showToast(err.message || "AI generation failed — try again", "error");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSubmitForm(e) {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    try {
      // If the seller generated (and optionally edited) an AI description,
      // save that. Otherwise the description is built from the structured
      // fields — descriptions.js on the backend applies that same fallback.
      const payload = { ...form, generatedDescription: aiDescription || undefined };
      if (editingId) {
        await api.updateDescription(editingId, payload);
        showToast("Description updated!", "success");
      } else {
        await api.createDescription(payload);
        showToast("Description created!", "success");
      }
      closeCreateModal();
      fetchDescriptions();
    } catch (err) {
      showToast(err.message || `Failed to ${editingId ? "update" : "create"} description`, "error");
    } finally {
      setSaving(false);
    }
  }

  const [deleting, setDeleting] = useState(null);
  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await api.deleteDescription(id);
      showToast("Description deleted", "info");
      fetchDescriptions();
    } catch (err) {
      showToast(err.message || "Failed to delete", "error");
    } finally {
      setDeleting(null);
    }
  }

  if (authLoading || !seller) {
    return (
      <>
        <Navbar />
        <main className="dashboard">
          <div className="container"><Loader size="lg" /></div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="dashboard">
        <div className="container">
          <div className="dashboard__head">
            <div>
              <p className="eyebrow">{seller.businessName}</p>
              <h1 className="dashboard__title">Every description you've written</h1>
            </div>
            <div className="dashboard__head-actions">
              <Button onClick={() => setCreateOpen(true)}>+ New description</Button>
              <Button variant="ghost" onClick={handleLogout}>Log out</Button>
            </div>
          </div>

          <div className="dashboard__toolbar">
            <Input
              placeholder="Search descriptions…"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="dashboard__search"
            />
            <div className="dashboard__filters">
              {["", ...TONES].map((t) => (
                <button key={t || "all"} className={`filter-pill ${filterTone === t ? "filter-pill--active" : ""}`}
                  onClick={() => { setFilterTone(t); setSearchQ(""); }}>
                  {t || "All"}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <Loader size="lg" />
          ) : descriptions.length === 0 ? (
            <div className="dashboard__empty">
              <p>No descriptions yet. Create your first one!</p>
              <Button onClick={() => setCreateOpen(true)}>+ New description</Button>
            </div>
          ) : (
            <div className="desc-grid">
              {descriptions.map((d) => (
                <article key={d._id} className="desc-card">
                  <div className="desc-card__top">
                    <span className={`tone-badge tone-badge--${d.tone}`}>{d.tone}</span>
                    <span className="desc-card__price">{d.price}</span>
                  </div>
                  <h3 className="desc-card__name">{d.productName}</h3>
                  <div className="desc-card__meta">
                    {d.weight && <span className="meta-tag">{d.weight}</span>}
                    {d.keyIngredients && <span className="meta-tag">{d.keyIngredients}</span>}
                  </div>
                  <p className="desc-card__body">{d.generatedDescription}</p>
                  <div className="desc-card__actions">
                    <Button variant="ghost" size="sm"
                      onClick={() => { navigator.clipboard.writeText(d.generatedDescription); showToast("Copied!", "success"); }}>
                      Copy
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(d)}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" loading={deleting === d._id}
                      onClick={() => handleDelete(d._id, d.productName)}>
                      Delete
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      <Modal isOpen={createOpen} onClose={closeCreateModal} title={editingId ? "Edit product description" : "New product description"} size="md">
        <form onSubmit={handleSubmitForm} className="create-form">
          <Input label="Product name" value={form.productName}
            onChange={(e) => setField("productName", e.target.value)}
            error={formErrors.productName} placeholder="e.g. Cold-Pressed Mustard Oil" />
          <div className="create-form__row">
            <Input label="Category" value={form.category}
              onChange={(e) => setField("category", e.target.value)} placeholder="e.g. Cooking Oils" />
            <Input label="Price" value={form.price}
              onChange={(e) => setField("price", e.target.value)} placeholder="e.g. ₹249" />
          </div>
          <div className="create-form__row">
            <Input label="Key ingredients" value={form.keyIngredients}
              onChange={(e) => setField("keyIngredients", e.target.value)}
              error={formErrors.keyIngredients} placeholder="e.g. 100% mustard seeds, no additives" />
            <Input label="Weight / pack size" value={form.weight}
              onChange={(e) => setField("weight", e.target.value)}
              error={formErrors.weight} placeholder="e.g. 1L bottle" />
          </div>
          <div className="create-form__tones">
            <p className="create-form__tone-label">Tone</p>
            <div className="create-form__tone-row">
              {TONES.map((t) => (
                <button key={t} type="button"
                  className={`tone-pill ${form.tone === t ? "tone-pill--active" : ""}`}
                  onClick={() => setField("tone", t)}>{t}</button>
              ))}
            </div>
          </div>
          <Input label="Feature list" multiline rows={2} value={form.features}
            onChange={(e) => setField("features", e.target.value)}
            error={formErrors.features}
            hint="A brief list of features or selling points — no need for full sentences."
            placeholder="cold-pressed, unrefined, rich aroma, traditional wooden ghani process" />
          <Input label="Additional notes (optional)" multiline rows={2} value={form.rawNotes}
            onChange={(e) => setField("rawNotes", e.target.value)}
            hint="Anything else worth mentioning that isn't covered above."
            placeholder="e.g. best paired with pickles and stir-fries" />

          <div className="ai-generate">
            <Button
              type="button"
              variant="ghost"
              className="ai-generate__btn"
              loading={aiLoading}
              onClick={handleGenerateWithAI}
            >
              ✨ Generate with Gemini
            </Button>
            {!aiDescription && !aiLoading && (
              <p className="ai-generate__hint">
                Optional — skip this and your fields above are saved as the description as-is.
              </p>
            )}
          </div>

          {aiLoading && (
            <div className="ai-preview ai-preview--loading">
              <Loader size="sm" label="Asking Gemini…" />
            </div>
          )}

          {aiDescription && !aiLoading && (
            <div className="ai-preview">
              <p className="ai-preview__label">AI-generated description — edit freely, this is what gets saved</p>
              <Input
                multiline
                rows={3}
                value={aiDescription}
                onChange={(e) => setAiDescription(e.target.value)}
              />
              <button type="button" className="ai-preview__clear" onClick={() => setAiDescription("")}>
                Discard AI version, use my fields instead
              </button>
            </div>
          )}

          <div className="create-form__footer">
            <Button type="button" variant="ghost" onClick={closeCreateModal}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingId ? "Update" : "Save"}</Button>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <Footer />
    </>
  );
}