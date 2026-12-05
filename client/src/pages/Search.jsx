
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ListingItem from '../components/ListingItem';
import {
  FaSearch,
  FaHome,
  FaCar,
  FaCouch,
  FaTag,
  FaSlidersH,
  FaBuilding,
} from 'react-icons/fa';

export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebardata, setSidebardata] = useState({
    searchTerm: '',
    type: 'all',
    parking: false,
    furnished: false,
    offer: false,
    sort: 'created_at',
    order: 'desc',
  });

  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get('searchTerm');
    const typeFromUrl = urlParams.get('type');
    const parkingFromUrl = urlParams.get('parking');
    const furnishedFromUrl = urlParams.get('furnished');
    const offerFromUrl = urlParams.get('offer');
    const sortFromUrl = urlParams.get('sort');
    const orderFromUrl = urlParams.get('order');

    const fetchListings = async () => {
      if (
        searchTermFromUrl ||
        typeFromUrl ||
        parkingFromUrl ||
        furnishedFromUrl ||
        offerFromUrl ||
        sortFromUrl ||
        orderFromUrl
      ) {
        setSidebardata({
          searchTerm: searchTermFromUrl || '',
          type: typeFromUrl || 'all',
          parking: parkingFromUrl === 'true',
          furnished: furnishedFromUrl === 'true',
          offer: offerFromUrl === 'true',
          sort: sortFromUrl || 'created_at',
          order: orderFromUrl || 'desc',
        });
      }

      setLoading(true);
      setShowMore(false);

      try {
        const searchQuery = urlParams.toString();
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/listing/get?${searchQuery}`);
        const data = await res.json();

        setListings(data);

        setShowMore(data.length > 8);
      } catch (error) {
        console.log(error);
        setListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [location.search]);

  const handleChange = (e) => {
    if (
      e.target.id === 'all' ||
      e.target.id === 'rent' ||
      e.target.id === 'sale'
    ) {
      setSidebardata({
        ...sidebardata,
        type: e.target.id,
      });
    }

    if (e.target.id === 'searchTerm') {
      setSidebardata({
        ...sidebardata,
        searchTerm: e.target.value,
      });
    }

    if (
      e.target.id === 'parking' ||
      e.target.id === 'furnished' ||
      e.target.id === 'offer'
    ) {
      setSidebardata({
        ...sidebardata,
        [e.target.id]: e.target.checked,
      });
    }

    if (e.target.id === 'sort_order') {
      const sort = e.target.value.split('_')[0] || 'created_at';
      const order = e.target.value.split('_')[1] || 'desc';

      setSidebardata({
        ...sidebardata,
        sort,
        order,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const urlParams = new URLSearchParams();

    urlParams.set('searchTerm', sidebardata.searchTerm);
    urlParams.set('type', sidebardata.type);
    urlParams.set('parking', sidebardata.parking);
    urlParams.set('furnished', sidebardata.furnished);
    urlParams.set('offer', sidebardata.offer);
    urlParams.set('sort', sidebardata.sort);
    urlParams.set('order', sidebardata.order);

    navigate(`/search?${urlParams.toString()}`);
  };

  const onShowMoreClick = async () => {
    const numberOfListings = listings.length;
    const startIndex = numberOfListings;

    const urlParams = new URLSearchParams(location.search);
    urlParams.set('startIndex', startIndex);

    try {
      const searchQuery = urlParams.toString();
     const res = await fetch(`${import.meta.env.VITE_API_URL}/api/listing/get?${searchQuery}`);
      const data = await res.json();

      if (data.length < 9) {
        setShowMore(false);
      }

      setListings([...listings, ...data]);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="flex flex-col lg:flex-row">

        {/* LEFT SIDEBAR */}

        <aside className="w-full lg:w-[350px] xl:w-[380px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white">

          <div className="p-6 md:p-8 lg:sticky lg:top-20">

            <div className="mb-7">
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-slate-800 text-white p-3 rounded-xl">
                  <FaSlidersH className="text-lg" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Find Your Property
                  </h2>
                  <p className="text-sm text-gray-500">
                    Customize your search
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-7">

              {/* SEARCH TERM */}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Search Location or Property
                </label>

                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type="text"
                    id="searchTerm"
                    placeholder="Search..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 outline-none focus:border-slate-600 focus:ring-2 focus:ring-slate-100 transition"
                    value={sidebardata.searchTerm}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* PROPERTY TYPE */}

              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                  Property Type
                </h3>

                <div className="grid grid-cols-3 gap-2">

                  {[
                    { id: 'all', label: 'All', icon: <FaHome /> },
                    { id: 'rent', label: 'Rent', icon: <FaBuilding /> },
                    { id: 'sale', label: 'Sale', icon: <FaHome /> },
                  ].map((item) => (
                    <label
                      key={item.id}
                      className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition ${
                        sidebardata.type === item.id
                          ? 'bg-slate-800 text-white border-slate-800 shadow-md'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        id={item.id}
                        checked={sidebardata.type === item.id}
                        onChange={handleChange}
                        className="sr-only"
                      />

                      <span className="text-lg">{item.icon}</span>
                      <span className="text-xs font-semibold">
                        {item.label}
                      </span>
                    </label>
                  ))}

                </div>
              </div>

              {/* OFFER */}

              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                  Special Deals
                </h3>

                <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                  sidebardata.offer
                    ? 'bg-slate-100 border-slate-500'
                    : 'bg-white border-slate-200 hover:border-slate-400'
                }`}>
                  <input
                    type="checkbox"
                    id="offer"
                    checked={sidebardata.offer}
                    onChange={handleChange}
                    className="w-4 h-4 accent-slate-800"
                  />

                  <FaTag className="text-slate-600" />

                  <span className="text-sm font-medium text-slate-700">
                    Show only special offers
                  </span>
                </label>
              </div>

              {/* AMENITIES */}

              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                  Amenities
                </h3>

                <div className="flex flex-col gap-3">

                  <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                    <div className="flex items-center gap-3">
                      <FaCar className="text-slate-500" />
                      <span className="text-sm text-slate-700 font-medium">
                        Parking Available
                      </span>
                    </div>

                    <input
                      type="checkbox"
                      id="parking"
                      checked={sidebardata.parking}
                      onChange={handleChange}
                      className="w-5 h-5 accent-slate-800"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                    <div className="flex items-center gap-3">
                      <FaCouch className="text-slate-500" />
                      <span className="text-sm text-slate-700 font-medium">
                        Furnished
                      </span>
                    </div>

                    <input
                      type="checkbox"
                      id="furnished"
                      checked={sidebardata.furnished}
                      onChange={handleChange}
                      className="w-5 h-5 accent-slate-800"
                    />
                  </label>

                </div>
              </div>

              {/* SORT */}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Sort Properties
                </label>

                <select
                  onChange={handleChange}
                  value={`${sidebardata.sort}_${sidebardata.order}`}
                  id="sort_order"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 outline-none focus:border-slate-600 text-sm text-slate-700 cursor-pointer"
                >
                  <option value="regularPrice_desc">
                    Price: High to Low
                  </option>

                  <option value="regularPrice_asc">
                    Price: Low to High
                  </option>

                  <option value="created_at_desc">
                    Latest Properties
                  </option>

                  <option value="created_at_asc">
                    Oldest Properties
                  </option>
                </select>
              </div>

              {/* SEARCH BUTTON */}

              <button
                type="submit"
                className="w-full bg-slate-800 text-white font-semibold py-4 rounded-xl hover:bg-slate-700 active:scale-[0.98] transition duration-200 shadow-md flex items-center justify-center gap-3"
              >
                <FaSearch />
                SEARCH PROPERTIES
              </button>

            </form>
          </div>
        </aside>

        {/* RIGHT CONTENT */}

        <main className="flex-1 min-w-0 px-5 py-8 md:px-8 lg:px-10">

          {/* PAGE HEADING */}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8 border-b border-slate-200 pb-5">

            <div>
              <p className="text-sm text-slate-500 font-medium mb-1">
                EXPLORE AMAN ESTATE
              </p>

              <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                Property Listings
              </h1>

              <p className="text-gray-500 text-sm mt-2">
                Discover a place that feels like home.
              </p>
            </div>

            {!loading && (
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
                <p className="text-sm text-slate-600">
                  <span className="font-bold text-slate-800">
                    {listings.length}
                  </span>{' '}
                  Properties Found
                </p>
              </div>
            )}

          </div>

          {/* LISTINGS */}

          <div className="flex flex-wrap gap-6 justify-center sm:justify-start">

            {/* NO LISTINGS */}

            {!loading && listings.length === 0 && (
              <div className="w-full flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-2xl">

                <div className="bg-slate-100 p-6 rounded-full mb-5">
                  <FaHome className="text-4xl text-slate-400" />
                </div>

                <h2 className="text-xl font-bold text-slate-700 mb-2">
                  No Properties Found
                </h2>

                <p className="text-gray-500 text-center max-w-sm px-4">
                  We couldn't find any properties matching your search.
                  Try changing your filters.
                </p>

              </div>
            )}

            {/* LOADING */}

            {loading && (
              <div className="w-full flex flex-col items-center justify-center py-24">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>

                <p className="text-slate-600 font-medium mt-5">
                  Finding your properties...
                </p>
              </div>
            )}

            {/* LISTING ITEMS */}

            {!loading &&
              listings.map((listing) => (
                <ListingItem
                  key={listing._id}
                  listing={listing}
                />
              ))}

          </div>

          {/* SHOW MORE */}

          {showMore && !loading && (
            <div className="flex justify-center mt-10">
              <button
                onClick={onShowMoreClick}
                className="bg-white border border-slate-300 text-slate-800 font-semibold px-10 py-3 rounded-xl hover:bg-slate-800 hover:text-white hover:border-slate-800 transition duration-200 shadow-sm"
              >
                Show More Properties
              </button>
            </div>
          )}

        </main>

      </div>
    </div>
  );
}
