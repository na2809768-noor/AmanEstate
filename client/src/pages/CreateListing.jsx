
import { useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function CreateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const [files, setFiles] = useState([]);

  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
  });

  const [imageUploadError, setImageUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Select Images
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    if (selectedFiles.length + formData.imageUrls.length > 6) {
      setImageUploadError('You can only upload 6 images per listing');
      setFiles([]);
      e.target.value = '';
      return;
    }

    setFiles(selectedFiles);
    setImageUploadError('');
  };

  // Upload Images to Cloudinary
  const handleImageSubmit = async (e) => {
    e.preventDefault();

    if (files.length === 0) {
      return setImageUploadError('Please select images first');
    }

    if (files.length + formData.imageUrls.length > 6) {
      return setImageUploadError('You can only upload 6 images per listing');
    }

    setUploading(true);
    setImageUploadError('');

    try {
      const promises = files.map((file) => storeImage(file));
      const urls = await Promise.all(promises);

      setFormData((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls, ...urls],
      }));

      setFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setImageUploadError(
        err.message || 'Image upload failed (2 MB max per image)'
      );
    } finally {
      setUploading(false);
    }
  };

  // Cloudinary Store Image
  const storeImage = async (file) => {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error(`${file.name} exceeds 2 MB`);
    }

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error('Cloudinary environment variables are missing');
    }

    const data = new FormData();

    data.append('file', file);
    data.append('upload_preset', uploadPreset);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: data,
      }
    );

    const result = await res.json();

    if (!res.ok) {
      throw new Error(
        result.error?.message || 'Cloudinary upload failed'
      );
    }

    return result.secure_url;
  };

  // Remove Image
  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index),
    }));
  };

  // Handle Input Changes
  const handleChange = (e) => {
    const { id, value, checked } = e.target;

    if (id === 'sale' || id === 'rent') {
      setFormData((prev) => ({
        ...prev,
        type: id,
      }));

      return;
    }

    if (id === 'parking' || id === 'furnished') {
      setFormData((prev) => ({
        ...prev,
        [id]: checked,
      }));

      return;
    }

    if (id === 'offer') {
      setFormData((prev) => ({
        ...prev,
        offer: checked,
        discountPrice: checked ? prev.discountPrice : 0,
      }));

      return;
    }

    if (
      id === 'bedrooms' ||
      id === 'bathrooms' ||
      id === 'regularPrice' ||
      id === 'discountPrice'
    ) {
      setFormData((prev) => ({
        ...prev,
        [id]: value === '' ? '' : Number(value),
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // Create Listing
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!currentUser?._id) {
      return setError('Please sign in before creating a listing');
    }

    if (formData.imageUrls.length < 1) {
      return setError('You must upload at least one image');
    }

    if (Number(formData.regularPrice) < 50) {
      return setError('Regular price must be at least 50');
    }

    if (
      formData.offer &&
      (
        Number(formData.discountPrice) < 0 ||
        Number(formData.discountPrice) >= Number(formData.regularPrice)
      )
    ) {
      return setError(
        'Discount price must be lower than regular price'
      );
    }

    setLoading(true);

    try {
      const listingData = {
        ...formData,
        userRef: currentUser._id,
      };

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/listing/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(listingData),
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        setError(data.message || 'Failed to create listing');
        return;
      }

      if (!data._id) {
        setError('Listing created but listing ID was not returned');
        return;
      }

      navigate(`/listing/${data._id}`);
    } catch (error) {
      setError(error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className='p-4 sm:p-6 max-w-5xl mx-auto my-6'>

      {/* Header Section */}
      <div className='text-center mb-8'>
        <h1 className='text-3xl sm:text-4xl font-bold text-slate-800'>
          Create a Listing
        </h1>

        <p className='text-gray-500 text-sm mt-2'>
          Fill in the property details and upload photos to publish your listing
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className='flex flex-col lg:flex-row gap-6'
      >

        {/* Left Column */}
        <div className='flex flex-col gap-5 flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200'>

          <h2 className='text-lg font-semibold text-slate-700 border-b pb-2'>
            Basic Information
          </h2>

          <div className='flex flex-col gap-4'>

            <div className='flex flex-col gap-1'>
              <label htmlFor='name' className='text-sm font-medium text-slate-700'>
                Property Title
              </label>

              <input
                type='text'
                placeholder='e.g. Modern 3-Bedroom Apartment'
                className='border border-gray-300 p-3 rounded-lg'
                id='name'
                maxLength='62'
                minLength='10'
                required
                onChange={handleChange}
                value={formData.name}
              />
            </div>

            <div className='flex flex-col gap-1'>
              <label htmlFor='description' className='text-sm font-medium text-slate-700'>
                Description
              </label>

              <textarea
                placeholder='Describe key features, neighborhood, and condition...'
                className='border border-gray-300 p-3 rounded-lg h-28 resize-none'
                id='description'
                required
                onChange={handleChange}
                value={formData.description}
              />
            </div>

            <div className='flex flex-col gap-1'>
              <label htmlFor='address' className='text-sm font-medium text-slate-700'>
                Address
              </label>

              <input
                type='text'
                placeholder='Full street address'
                className='border border-gray-300 p-3 rounded-lg'
                id='address'
                required
                onChange={handleChange}
                value={formData.address}
              />
            </div>

          </div>

          {/* Property Type & Features */}
          <div className='pt-2'>

            <p className='text-sm font-medium text-slate-700 mb-3'>
              Property Type & Features
            </p>

            <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>

              <label htmlFor='sale' className='flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer'>
                <input
                  type='checkbox'
                  id='sale'
                  onChange={handleChange}
                  checked={formData.type === 'sale'}
                />
                <span className='text-sm'>Sell</span>
              </label>

              <label htmlFor='rent' className='flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer'>
                <input
                  type='checkbox'
                  id='rent'
                  onChange={handleChange}
                  checked={formData.type === 'rent'}
                />
                <span className='text-sm'>Rent</span>
              </label>

              <label htmlFor='parking' className='flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer'>
                <input
                  type='checkbox'
                  id='parking'
                  onChange={handleChange}
                  checked={formData.parking}
                />
                <span className='text-sm'>Parking spot</span>
              </label>

              <label htmlFor='furnished' className='flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer'>
                <input
                  type='checkbox'
                  id='furnished'
                  onChange={handleChange}
                  checked={formData.furnished}
                />
                <span className='text-sm'>Furnished</span>
              </label>

              <label htmlFor='offer' className='flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer'>
                <input
                  type='checkbox'
                  id='offer'
                  onChange={handleChange}
                  checked={formData.offer}
                />
                <span className='text-sm'>Offer</span>
              </label>

            </div>
          </div>

          {/* Beds & Baths */}
          <div className='flex flex-wrap gap-6'>

            <div className='flex items-center gap-2'>
              <label htmlFor='bedrooms' className='font-semibold'>
                Beds:
              </label>

              <input
                type='number'
                id='bedrooms'
                min='1'
                max='30'
                required
                className='p-3 border border-gray-300 rounded-lg w-20'
                onChange={handleChange}
                value={formData.bedrooms}
              />
            </div>

            <div className='flex items-center gap-2'>
              <label htmlFor='bathrooms' className='font-semibold'>
                Baths:
              </label>

              <input
                type='number'
                id='bathrooms'
                min='1'
                max='10'
                required
                className='p-3 border border-gray-300 rounded-lg w-20'
                onChange={handleChange}
                value={formData.bathrooms}
              />
            </div>

          </div>

          {/* Pricing */}
          <div className='flex flex-col gap-4'>

            <div className='flex flex-col gap-2'>
              <label htmlFor='regularPrice' className='font-semibold'>
                Regular price
              </label>

              <input
                type='number'
                id='regularPrice'
                min='50'
                max='100000000'
                required
                className='p-3 border border-gray-300 rounded-lg w-full'
                onChange={handleChange}
                value={formData.regularPrice}
              />

              <span className='text-xs text-gray-500'>
                $ / month (minimum 50)
              </span>
            </div>

            {formData.offer && (
              <div className='flex flex-col gap-2'>
                <label htmlFor='discountPrice' className='font-semibold'>
                  Discounted price
                </label>

                <input
                  type='number'
                  id='discountPrice'
                  min='0'
                  max={Math.max(0, Number(formData.regularPrice) - 1)}
                  required
                  className='p-3 border border-gray-300 rounded-lg w-full'
                  onChange={handleChange}
                  value={formData.discountPrice}
                />

                <span className='text-xs text-gray-500'>
                  $ / month
                </span>
              </div>
            )}

          </div>

        </div>

        {/* Right Column: Media Upload */}
        <div className='flex flex-col gap-5 flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200'>

          <h2 className='text-lg font-semibold text-slate-700 border-b pb-2'>
            Property Images
          </h2>

          <p className='text-sm text-gray-500'>
            The first image will be the cover (max 6 images)
          </p>

          {/* Image Upload */}
          <div className='flex flex-wrap items-center gap-3'>

            <input
              ref={fileInputRef}
              onChange={handleFileChange}
              className='hidden'
              type='file'
              id='images'
              accept='image/*'
              multiple
            />

            <label
              htmlFor='images'
              className='cursor-pointer border border-gray-300 rounded-md px-4 py-3 text-sm font-medium text-slate-700 hover:bg-gray-50'
            >
              Choose Files
            </label>

            <span className='text-sm text-gray-500 break-all'>
              {files.length > 0
                ? `${files.length} file(s) selected`
                : 'No file chosen'}
            </span>

            <button
              type='button'
              disabled={uploading || files.length === 0}
              onClick={handleImageSubmit}
              className='px-5 py-3 border border-green-700 text-green-700 rounded-md uppercase font-semibold text-sm hover:bg-green-50 disabled:opacity-50'
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>

          </div>

          {/* Upload Error */}
          {imageUploadError && (
            <p className='text-red-600 text-sm'>
              {imageUploadError}
            </p>
          )}

          {/* Uploaded Images Preview */}
          {formData.imageUrls.length > 0 && (
            <div className='flex flex-col gap-4'>

              {formData.imageUrls.map((url, index) => (
                <div
                  key={url}
                  className='flex items-center justify-between border border-gray-200 p-3 rounded-lg gap-3'
                >

                  <img
                    src={url}
                    alt='listing'
                    className='w-24 h-20 object-cover rounded-lg'
                  />

                  {index === 0 && (
                    <span className='text-green-700 font-semibold text-sm'>
                      Cover
                    </span>
                  )}

                  <button
                    type='button'
                    onClick={() => handleRemoveImage(index)}
                    className='px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 rounded-md uppercase hover:bg-red-50'
                  >
                    Delete
                  </button>

                </div>
              ))}

            </div>
          )}

          {/* Create Listing Button */}
          <button
            type='submit'
            disabled={loading || uploading}
            className='mt-2 w-full p-3.5 bg-slate-700 text-white font-semibold rounded-lg uppercase tracking-wide hover:opacity-95 disabled:opacity-70'
          >
            {loading ? 'Creating...' : 'Create Listing'}
          </button>

          {/* Form Error */}
          {error && (
            <p className='text-red-600 text-sm text-center'>
              {error}
            </p>
          )}

        </div>

      </form>
    </main>
  );
}
