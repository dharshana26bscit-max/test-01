import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, LocateFixed, MapPin, Send, Trash2 } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, LANDMARK_PRESETS, URGENCIES } from '../data/constants.js';
import { CategoryIcon } from '../components/Badge.jsx';
import { compressImageFile } from '../utils/storage.js';

export default function ReportScreen({ draft, onClearDraft, onSubmitIssue }) {
  const [title, setTitle] = useState(draft?.title || '');
  const [description, setDescription] = useState(draft?.description || '');
  const [location, setLocation] = useState(draft?.location || '');
  const [category, setCategory] = useState(draft?.category || 'Ramp');
  const [urgency, setUrgency] = useState(draft?.urgency || 'High');
  const [photo, setPhoto] = useState(draft?.photo || '');
  const [photoLabel, setPhotoLabel] = useState('');
  const [locating, setLocating] = useState(false);
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (draft) {
      setTitle(draft.title || '');
      setDescription(draft.description || '');
      setLocation(draft.location || '');
      setCategory(draft.category || 'Ramp');
      setUrgency(draft.urgency || 'High');
      setPhoto(draft.photo || '');
    }
  }, [draft]);

  const handleUseLocation = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      setLocation('MG Road Junction, Ward 12');
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        setLocation(`Near ${lat}, ${lng} (GPS Pin)`);
        setErrors((prev) => ({ ...prev, location: undefined }));
        setLocating(false);
      },
      () => {
        setLocation('MG Road Junction, Ward 12 (Approx.)');
        setErrors((prev) => ({ ...prev, location: undefined }));
        setLocating(false);
      },
      { timeout: 4500 }
    );
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const dataUrl = await compressImageFile(file);
      setPhoto(dataUrl);
      setPhotoLabel(file.name);
    } catch (err) {
      setPhotoError(err.message || 'Could not process image.');
    }
  };

  const handleUseSamplePhoto = () => {
    const cat = CATEGORY_MAP[category];
    setPhoto(cat?.samplePhoto || '/images/issue-ramp.jpg');
    setPhotoLabel(`Sample ${category} photo`);
    setPhotoError('');
  };

  const validate = () => {
    const next = {};
    if (title.trim().length < 5) {
      next.title = 'Please enter a short title (at least 5 characters).';
    }
    if (description.trim().length < 12) {
      next.description = 'Please describe the barrier clearly (at least 12 characters).';
    }
    if (location.trim().length < 3) {
      next.location = 'Please enter a street name or nearby landmark.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const finalPhoto = photo || CATEGORY_MAP[category]?.samplePhoto || '/images/issue-ramp.jpg';
    onSubmitIssue({
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      category,
      urgency,
      photo: finalPhoto,
    });
    if (onClearDraft) onClearDraft();
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate aria-label="Report accessibility issue form">
      <div className="hero-card" style={{ padding: 14 }}>
        <h2 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--blue-900)' }}>
          Report an Accessibility Barrier
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Share a clear photo and location so neighbours and ward teams can respond faster.
        </p>
        {draft && (
          <p
            style={{
              margin: '8px 0 0',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--blue-800)',
            }}
          >
            Pre-filled from your street accessibility check. Review and submit!
          </p>
        )}
      </div>

      {/* Category Picker */}
      <fieldset style={{ border: 'none', padding: 0, margin: 0 }} className="field">
        <legend className="field-label" style={{ marginBottom: 6 }}>
          <span>Category</span>
          <span className="field-req">Required</span>
        </legend>
        <div className="option-grid">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`option-card ${category === cat.id ? 'option-card--selected' : ''}`}
              aria-pressed={category === cat.id}
              onClick={() => setCategory(cat.id)}
            >
              <CategoryIcon category={cat.id} size={20} />
              <span>
                {cat.label}
                <span className="option-card-sub">{cat.shortLabel === 'Toilet' ? 'Stalls & rails' : cat.id === 'Ramp' ? 'Curbs & slopes' : cat.id === 'Road' ? 'Crossings' : cat.id === 'Footpath' ? 'Paving & path' : 'Bus & transit'}</span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      {/* Title */}
      <div className="field">
        <label htmlFor="report-title" className="field-label">
          <span>Issue Title</span>
          <span className="field-req">Required</span>
        </label>
        <input
          id="report-title"
          type="text"
          className="field-input"
          placeholder="e.g., Steep ramp without handrail at bank entrance"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
          }}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'err-title' : undefined}
        />
        {errors.title && (
          <p id="err-title" className="field-error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="field">
        <label htmlFor="report-desc" className="field-label">
          <span>Description</span>
          <span className="field-req">Required</span>
        </label>
        <textarea
          id="report-desc"
          className="field-textarea"
          placeholder="Explain who is affected and what needs to be fixed..."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
          }}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'err-desc' : undefined}
        />
        {errors.description && (
          <p id="err-desc" className="field-error" role="alert">
            {errors.description}
          </p>
        )}
      </div>

      {/* Location */}
      <div className="field">
        <label htmlFor="report-location" className="field-label">
          <span>Location</span>
          <span className="field-req">Required</span>
        </label>
        <input
          id="report-location"
          type="text"
          className="field-input"
          placeholder="Street name, junction, or landmark"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            if (errors.location) setErrors((p) => ({ ...p, location: undefined }));
          }}
          aria-invalid={Boolean(errors.location)}
          aria-describedby={errors.location ? 'err-loc' : undefined}
        />
        {errors.location && (
          <p id="err-loc" className="field-error" role="alert">
            {errors.location}
          </p>
        )}
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={handleUseLocation}
          disabled={locating}
          style={{ alignSelf: 'flex-start' }}
        >
          <LocateFixed size={17} aria-hidden="true" />
          {locating ? 'Getting Location...' : 'Use Current Location'}
        </button>
        <div className="chip-scroll" aria-label="Quick neighbourhood landmarks">
          {LANDMARK_PRESETS.map((spot) => (
            <button
              key={spot}
              type="button"
              className={`chip ${location === spot ? 'chip--active' : ''}`}
              style={{ minHeight: 38, fontSize: '0.78rem', padding: '5px 11px' }}
              onClick={() => {
                setLocation(spot);
                setErrors((p) => ({ ...p, location: undefined }));
              }}
            >
              <MapPin size={13} aria-hidden="true" />
              {spot}
            </button>
          ))}
        </div>
      </div>

      {/* Photo Upload */}
      <div className="field">
        <span className="field-label">
          <span>Photo Upload</span>
          <span className="muted-text" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
            Optional (recommended)
          </span>
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label="Upload photo of accessibility issue"
          onChange={handleFileChange}
        />

        {photo ? (
          <div className="photo-preview-wrap">
            <img src={photo} alt="Preview of uploaded issue" />
            <div className="photo-preview-actions">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                style={{ flex: 1 }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={16} aria-hidden="true" />
                Change Photo
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => {
                  setPhoto('');
                  setPhotoLabel('');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                aria-label="Remove selected photo"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
            {photoLabel && (
              <p className="muted-text" style={{ margin: 0, padding: '0 12px 10px', fontSize: '0.76rem' }}>
                Attached: {photoLabel}
              </p>
            )}
          </div>
        ) : (
          <div className="upload-zone">
            <Camera size={30} color="#1565C0" aria-hidden="true" />
            <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: 'var(--blue-900)' }}>
              Add a photo of the issue
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={17} aria-hidden="true" />
                Upload / Take Photo
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleUseSamplePhoto}
              >
                Use Sample Photo
              </button>
            </div>
          </div>
        )}
        {photoError && (
          <p className="field-error" role="alert">
            {photoError}
          </p>
        )}
      </div>

      {/* Urgency Level */}
      <fieldset style={{ border: 'none', padding: 0, margin: 0 }} className="field">
        <legend className="field-label" style={{ marginBottom: 6 }}>
          <span>Urgency Level</span>
          <span className="field-req">Required</span>
        </legend>
        <div className="urgency-grid">
          {URGENCIES.map((u) => (
            <button
              key={u.id}
              type="button"
              className={`option-card ${urgency === u.id ? 'option-card--selected' : ''}`}
              aria-pressed={urgency === u.id}
              onClick={() => setUrgency(u.id)}
              style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}
            >
              <span>{u.label}</span>
              <span className="option-card-sub">{u.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <button type="submit" className="btn btn--primary btn--block" style={{ marginTop: 4 }}>
        <Send size={19} aria-hidden="true" />
        Submit Accessibility Report
      </button>
    </form>
  );
}
