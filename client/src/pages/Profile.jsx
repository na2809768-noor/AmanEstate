
import { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  signOutUserStart,
  signOutUserSuccess,
  signOutUserFailure,
} from '../redux/user/userSlice';

export default function Profile() {
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [filePerc, setFilePerc] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [showListingsError, setShowListingsError] = useState(false);
  const [userListings, setUserListings] = useState([]);
  const [showListings, setShowListings] = useState(false);
  const [loadingListings, setLoadingListings] = useState(false);

  const [formData, setFormData] = useState({});

  const fileRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setUploadError('');
    setUploadSuccess(false);
    setFilePerc(0);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Invalid image! Only JPG, PNG and WEBP allowed.');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Image must be less than 2MB.');
      e.target.value = '';
      return;
    }

    const imageFormData = new FormData();
    imageFormData.append('file', file);
    imageFormData.append(
      'upload_preset',
      import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
    );

    setUploading(true);

    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const progress = Math.round(
          (event.loaded / event.total) * 100
        );
        setFilePerc(progress);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);

        if (xhr.status >= 200 && xhr.status < 300) {
          setImageUrl(data.secure_url);
          setFormData((prev) => ({
            ...prev,
            avatar: data.secure_url,
          }));
          setFilePerc(100);
          setUploadError('');
          setUploadSuccess(true);
        } else {
          setUploadError(data.error?.message || 'Image upload failed.');
          setFilePerc(0);
        }
      } catch {
        setUploadError('Invalid server response.');
        setFilePerc(0);
      }

      setUploading(false);
      e.target.value = '';
    };

    xhr.onerror = () => {
      setUploadError('Network error! Please try again.');
      setFilePerc(0);
      setUploading(false);
      e.target.value = '';
    };

    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`
    );

    xhr.send(imageFormData);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser?._id) return;

    try {
      setUpdateSuccess(false);
      dispatch(updateUserStart());

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        dispatch(updateUserFailure(data.message || 'Update failed!'));
        return;
      }

      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true);
    } catch (error) {
      dispatch(updateUserFailure(error.message));
    }
  };

  const handleDeleteUser = async () => {
    if (!currentUser?._id) return;

    try {
      dispatch(deleteUserStart());

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        dispatch(deleteUserFailure(data.message || 'Delete failed!'));
        return;
      }

      dispatch(deleteUserSuccess(data));
      navigate('/sign-in');
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/signout`, {
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        dispatch(signOutUserFailure(data.message || 'Sign out failed!'));
        return;
      }

      dispatch(signOutUserSuccess(data));
      navigate('/sign-in');
    } catch (error) {
      dispatch(signOutUserFailure(error.message));
    }
  };

  const handleShowListings = async () => {
    if (showListings) {
      setShowListings(false);
      return;
    }

    try {
      setShowListingsError(false);
      setLoadingListings(true);

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/user/listings/${currentUser._id}`,
        {
          method: 'GET',
          credentials: 'include',
        }
      );

      const data = await res.json();

      if (!res.ok || data.success === false) {
        setShowListingsError(true);
        return;
      }

      setUserListings(
        Array.isArray(data) ? data : data.listings || []
      );

      setShowListings(true);
    } catch {
      setShowListingsError(true);
    } finally {
      setLoadingListings(false);
    }
  };

  const handleListingDelete = async (listingId) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/listing/delete/${listingId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await res.json();

      if (data.success === false) {
        console.log(data.message);
        return;
      }

      setUserListings((prev) =>
        prev.filter((listing) => listing._id !== listingId)
      );
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <div className='p-3 max-w-lg mx-auto'>
      <h1 className='text-3xl font-semibold text-center my-7'>
        Profile
      </h1>

      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
        <img
          onClick={() => !uploading && fileRef.current.click()}
          src={imageUrl || currentUser?.avatar}
          alt='profile'
          className='rounded-full h-24 w-24 object-cover cursor-pointer self-center mt-2'
        />

        <input
          type='file'
          ref={fileRef}
          hidden
          accept='image/jpeg,image/png,image/webp'
          onChange={handleImageChange}
        />

        {uploading && (
          <>
            <div className='w-full bg-gray-200 rounded-full h-3'>
              <div
                className='bg-green-600 h-3 rounded-full transition-all duration-300'
                style={{ width: `${filePerc}%` }}
              ></div>
            </div>

            <p className='text-center text-blue-600'>
              Uploading {filePerc}%
            </p>
          </>
        )}

        {uploadSuccess && (
          <p className='text-center text-green-600 font-medium'>
            Image uploaded successfully!
          </p>
        )}

        {uploadError && (
          <p className='text-center text-red-700'>
            {uploadError}
          </p>
        )}

        <input
          type='text'
          placeholder='username'
          defaultValue={currentUser?.username}
          id='username'
          className='border p-3 rounded-lg'
          onChange={handleChange}
        />

        <input
          type='email'
          placeholder='email'
          defaultValue={currentUser?.email}
          id='email'
          className='border p-3 rounded-lg'
          onChange={handleChange}
        />

        <input
          type='password'
          placeholder='New password'
          id='password'
          className='border p-3 rounded-lg'
          onChange={handleChange}
        />

        <button
          type='submit'
          disabled={loading || uploading}
          className='bg-slate-700 text-white rounded-lg p-3 uppercase hover:opacity-95 disabled:opacity-80'
        >
          {loading ? 'Updating...' : 'Update'}
        </button>

        <Link
          className='bg-green-700 text-white p-3 rounded-lg uppercase text-center hover:opacity-95'
          to={"/create-listing"}
        >
          Create Listing
        </Link>
      </form>

      <div className='flex justify-between mt-5'>
        <span
          onClick={handleDeleteUser}
          className='text-red-700 cursor-pointer'
        >
          Delete account
        </span>

        <span
          onClick={handleSignOut}
          className='text-red-700 cursor-pointer'
        >
          Sign out
        </span>
      </div>

      {error && (
        <p className='text-red-700 mt-5 text-center'>
          {error}
        </p>
      )}

      {updateSuccess && (
        <p className='text-green-700 mt-5 text-center'>
          User is updated successfully!
        </p>
      )}

      <button
        onClick={handleShowListings}
        disabled={loadingListings}
        className='text-green-700 w-full mt-5'
      >
        {loadingListings
          ? 'Loading...'
          : showListings
          ? 'Hide Listings'
          : 'Show Listings'}
      </button>

      <p className='text-red-700 mt-5'>
        {showListingsError ? 'Error showing listings' : ''}
      </p>

      {showListings && userListings.length > 0 && (
        <div className='flex flex-col gap-4'>
          <h1 className='text-center mt-7 text-2xl font-semibold'>
            Your Listings
          </h1>

          {userListings.map((listing) => (
            <div
              key={listing._id}
              className='border rounded-lg p-3 flex justify-between items-center gap-4'
            >
              <Link to={`/listing/${listing._id}`}>
                <img
                  src={listing.imageUrls?.[0]}
                  alt='listing cover'
                  className='h-16 w-16 object-contain'
                />
              </Link>

              <Link
                className='text-slate-700 font-semibold hover:underline truncate flex-1'
                to={`/listing/${listing._id}`}
              >
                <p>{listing.name}</p>
              </Link>

              <div className='flex flex-col items-center'>
                <button
                  onClick={() => handleListingDelete(listing._id)}
                  type='button'
                  className='text-red-700 uppercase'
                >
                  Delete
                </button>

                <button
                  onClick={() => navigate(`/update-listing/${listing._id}`)}
                  className='text-green-700 uppercase'
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showListings && userListings.length === 0 && (
        <p className='text-center mt-7 text-gray-600'>
          You have no listings yet.
        </p>
      )}
    </div>
  );
}
