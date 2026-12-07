import { useState, useEffect } from 'react';
import { Upload, X } from 'lucide-react';
import { resolveMediaUrl } from '../common/index.jsx';

const inputClass =
  'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue';
const labelClass = 'block text-xs font-medium text-navy mb-1';

export default function NewsForm({ formData = {}, onChange, errors = {} }) {
  const [imageCoverPreview, setImageCoverPreview] = useState(null);
  const [imagesPreview, setImagesPreview] = useState([]);
  const [tagInput, setTagInput] = useState(formData.tagInput || '');

  const coverImageError = errors.imageCover || errors.coverImage;

  const tags = Array.isArray(formData.tags)
    ? formData.tags
    : (formData.tags || '')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);

  const addTag = (textToAdd) => {
    const raw = (textToAdd !== undefined ? textToAdd : tagInput)
      .trim()
      .replace(/^,+|,+$/g, '');
    if (!raw) {
      setTagInput('');
      if (formData.tagInput) onChange?.({ ...formData, tagInput: '' });
      return;
    }

    const newParts = raw
      .split(/[, ]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const updatedTags = [...tags];

    newParts.forEach((part) => {
      if (!updatedTags.some((t) => t.toLowerCase() === part.toLowerCase())) {
        updatedTags.push(part);
      }
    });

    onChange?.({
      ...formData,
      tags: updatedTags.join(','),
      tagInput: '',
    });
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === ',' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      handleRemoveTag(tags.length - 1);
    }
  };

  const handleTagInputChange = (e) => {
    const val = e.target.value;
    if (val.includes(',') || val.includes(' ')) {
      addTag(val);
    } else {
      setTagInput(val);
      onChange?.({ ...formData, tagInput: val });
    }
  };

  const handleTagBlur = () => {
    if (tagInput.trim()) addTag();
  };

  const handleRemoveTag = (index) => {
    const updatedTags = tags.filter((_, i) => i !== index);
    onChange?.({ ...formData, tags: updatedTags.join(',') });
  };

  useEffect(() => {
    const objectUrls = [];

    if (formData.imageCover instanceof File) {
      const url = URL.createObjectURL(formData.imageCover);
      objectUrls.push(url);
      setImageCoverPreview(url);
    } else if (formData.imageCover && typeof formData.imageCover === 'string') {
      setImageCoverPreview(resolveMediaUrl(formData.imageCover));
    } else {
      setImageCoverPreview(null);
    }

    if (Array.isArray(formData.images)) {
      const previews = formData.images.map((img) => {
        if (img instanceof File) {
          const url = URL.createObjectURL(img);
          objectUrls.push(url);
          return url;
        }
        return resolveMediaUrl(img);
      });
      setImagesPreview(previews);
    } else {
      setImagesPreview([]);
    }

    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [formData.imageCover, formData.images]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange?.({ ...formData, [name]: value });
  };

  const handleImageCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onChange?.({ ...formData, imageCover: file, imageCoverCleared: false });
    }
    e.target.value = '';
  };

  const handleRemoveCover = (e) => {
    e.stopPropagation();
    onChange?.({ ...formData, imageCover: null, imageCoverCleared: true });
  };

  const handleImagesChange = (e) => {
    const newFiles = Array.from(e.target.files || []);
    if (newFiles.length === 0) return;
    const updatedImages = [...(formData.images || []), ...newFiles];
    onChange?.({ ...formData, images: updatedImages });
    e.target.value = '';
  };

  const handleRemoveImage = (idx) => {
    const updatedImages = (formData.images || []).filter((_, i) => i !== idx);
    onChange?.({ ...formData, images: updatedImages });
  };

  return (
    <div className="space-y-4">
      {/* Cover Image Upload */}
      <div className="space-y-2">
        <label className={`${labelClass} ${coverImageError ? 'text-red-500' : ''}`}>
          Cover Image <span className="text-red-500">*</span>
        </label>
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer bg-blue-50 transition-colors relative ${
            coverImageError ? 'border-red-500 bg-red-50' : 'border-[#136ECA]'
          }`}
          onClick={() => document.getElementById('news-imageCover')?.click()}
        >
          <div className="flex flex-col items-center">
            {imageCoverPreview && (
              <div className="relative group flex flex-col items-center mb-4">
                <img
                  src={imageCoverPreview}
                  alt="Cover preview"
                  className="h-32 w-32 object-contain rounded-lg border border-gray-200 shadow-sm bg-white"
                />
                <button
                  type="button"
                  onClick={handleRemoveCover}
                  className="absolute right-1 top-1 rounded-full bg-red-600 p-1.5 text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
                  title="Remove cover image"
                  aria-label="Remove cover image"
                >
                  <X size={14} />
                </button>
                {!(formData.imageCover instanceof File) && (
                  <span className="text-xs text-gray-400 mt-1.5 italic">Current Cover</span>
                )}
              </div>
            )}
            <Upload className="h-8 w-8 text-[#136ECA] mb-2" />
            <p className="text-sm text-gray-600">Drag your news cover image to start uploading</p>
            <p className="text-xs text-gray-400 mt-1 mb-1">OR</p>
            <span className="text-[#136ECA] text-sm font-medium">Click here to browse</span>
          </div>
        </div>
        <input
          id="news-imageCover"
          name="imageCover"
          type="file"
          accept="image/*"
          onChange={handleImageCoverChange}
          className="hidden"
        />
        {coverImageError && <p className="text-xs text-red-500">{coverImageError}</p>}
      </div>

      {/* News Images (Gallery) Upload */}
      <div className="space-y-2">
        <label className={labelClass}>News Images (Gallery)</label>
        <div
          className="border-2 border-dashed border-[#136ECA] rounded-lg p-6 text-center cursor-pointer bg-blue-50 transition-colors"
          onClick={() => document.getElementById('news-images')?.click()}
        >
          <div className="flex flex-col items-center">
            {imagesPreview.length > 0 && (
              <div className="w-full mb-4">
                <p className="text-xs text-gray-500 font-medium mb-2">
                  {imagesPreview.length} image{imagesPreview.length > 1 ? 's' : ''} selected
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {imagesPreview.map((preview, idx) => (
                    <div key={idx} className="relative group aspect-square">
                      <img
                        src={preview}
                        alt={`Gallery ${idx + 1}`}
                        className="h-24 w-full object-cover rounded-lg border border-gray-200 shadow-sm bg-white"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveImage(idx);
                        }}
                        className="absolute top-1 right-1 rounded-full bg-red-600 p-1.5 text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
                        title="Remove image"
                        aria-label="Remove image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <Upload className="h-8 w-8 text-[#136ECA] mb-2" />
            <p className="text-sm text-gray-600">Drag news gallery images to start uploading</p>
            <p className="text-xs text-gray-400 mt-1 mb-1">OR</p>
            <span className="text-[#136ECA] text-sm font-medium">Click here to browse</span>
          </div>
        </div>
        <input
          id="news-images"
          name="images"
          type="file"
          accept="image/*"
          multiple
          onChange={handleImagesChange}
          className="hidden"
        />
      </div>

      {/* Article Title */}
      <div>
        <label htmlFor="news-title" className={labelClass}>
          Article Title <span className="text-red-500">*</span>
        </label>
        <input
          id="news-title"
          name="title"
          placeholder="Enter article title..."
          value={formData.title || ''}
          onChange={handleChange}
          required
          className={`${inputClass} ${errors.title ? 'border-red-500' : ''}`}
        />
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Category */}
        <div>
          <label htmlFor="news-catagory" className={labelClass}>
            Category <span className="text-red-500">*</span>
          </label>
          <input
            id="news-catagory"
            name="catagory"
            list="news-category-options"
            placeholder="e.g., Academy, Productions, Events..."
            value={formData.catagory || ''}
            onChange={handleChange}
            required
            className={`${inputClass} ${errors.catagory ? 'border-red-500' : ''}`}
          />
          <datalist id="news-category-options">
            <option value="Academy" />
            <option value="Productions" />
            <option value="Events" />
            <option value="Announcements" />
            <option value="Company News" />
            <option value="Industry News" />
          </datalist>
        </div>

        {/* Author Name */}
        <div>
          <label htmlFor="news-author" className={labelClass}>
            Author Name <span className="text-red-500">*</span>
          </label>
          <input
            id="news-author"
            name="author"
            placeholder="Enter author name..."
            value={formData.author || ''}
            onChange={handleChange}
            required
            className={`${inputClass} ${errors.author ? 'border-red-500' : ''}`}
          />
        </div>
      </div>

      {/* Descriptions 1-4 */}
      <div>
        <label htmlFor="descriptionOne" className={labelClass}>
          Article Description One <span className="text-red-500">*</span>
        </label>
        <textarea
          id="descriptionOne"
          name="descriptionOne"
          placeholder="Write your article intro / summary here..."
          value={formData.descriptionOne || ''}
          onChange={handleChange}
          rows={3}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="descriptionTwo" className={labelClass}>
          Article Description Two
        </label>
        <textarea
          id="descriptionTwo"
          name="descriptionTwo"
          placeholder="Write more content here..."
          value={formData.descriptionTwo || ''}
          onChange={handleChange}
          rows={3}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="discriptionThree" className={labelClass}>
          Article Description Three
        </label>
        <textarea
          id="discriptionThree"
          name="discriptionThree"
          placeholder="Write more content here..."
          value={formData.discriptionThree || ''}
          onChange={handleChange}
          rows={3}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="discriptionFour" className={labelClass}>
          Article Description Four
        </label>
        <textarea
          id="discriptionFour"
          name="discriptionFour"
          placeholder="Write more content here..."
          value={formData.discriptionFour || ''}
          onChange={handleChange}
          rows={3}
          className={inputClass}
        />
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="news-tags" className={labelClass}>
          Tags
        </label>
        <div className="flex flex-wrap items-center gap-2 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-1.5 focus-within:ring-2 focus-within:ring-[#136ECA]">
          {tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-[#136ECA]"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(index)}
                className="rounded-full p-0.5 text-[#136ECA] hover:bg-blue-200 hover:text-red-600"
                title="Remove tag"
                aria-label={`Remove ${tag}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          <input
            id="news-tags"
            type="text"
            value={tagInput}
            onChange={handleTagInputChange}
            onKeyDown={handleTagKeyDown}
            onBlur={handleTagBlur}
            placeholder={
              tags.length === 0
                ? 'Type a tag and press space or comma...'
                : 'Add another tag...'
            }
            className="flex-1 min-w-[150px] border-none bg-transparent text-sm outline-none placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        {/* Published Date */}
        <div>
          <label htmlFor="happenedOn" className={labelClass}>
            Published Date <span className="text-red-500">*</span>
          </label>
          <input
            id="happenedOn"
            name="happenedOn"
            type="date"
            value={formData.happenedOn || ''}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>

        {/* Status */}
        <div>
          <span className={labelClass}>Status</span>
          <div className="flex gap-5 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="news-status"
                value="published"
                checked={(formData.status || 'published') === 'published'}
                onChange={() => onChange?.({ ...formData, status: 'published' })}
                className="accent-[#136ECA]"
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="news-status"
                value="draft"
                checked={formData.status === 'draft'}
                onChange={() => onChange?.({ ...formData, status: 'draft' })}
                className="accent-[#136ECA]"
              />
              Draft
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
