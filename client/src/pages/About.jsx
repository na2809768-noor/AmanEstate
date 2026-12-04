
import { FaHome, FaBullseye, FaEye, FaSearch, FaKey, FaUsers, FaCheckCircle, FaHandshake } from 'react-icons/fa';

export default function About() {
  return (
    <div className="bg-white">

      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center">
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"
          alt="Aman Estate"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60"></div>

        <div className="relative text-center text-white px-4">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            About Aman Estate
          </h1>
          <p className="text-lg md:text-xl">
            Your Dream Property, Our Commitment.
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">

          <div>
            <h2 className="text-3xl font-bold mb-5">
              Welcome to <span className="text-slate-600">Aman Estate</span>
            </h2>

            <p className="text-gray-600 leading-7 mb-4">
              Welcome to Aman Estate, your trusted destination for
              discovering the perfect place to call home.
            </p>

            <p className="text-gray-600 leading-7">
              We believe finding a property should be simple,
              convenient, and stress-free. Whether you are looking
              for a comfortable home, a modern apartment, or an
              investment opportunity, Aman Estate helps you explore
              properties that match your needs and lifestyle.
            </p>
          </div>

          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"
            alt="Modern Home"
            className="rounded-2xl w-full h-80 object-cover shadow-lg"
          />

        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-8">

          <div className="bg-white p-8 rounded-xl shadow-sm">
            <FaBullseye className="text-4xl text-slate-700 mb-5" />
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-7">
              Our mission is to make property searching easier
              and more accessible for everyone. We aim to provide
              a platform where users can explore property listings,
              compare options, and make informed decisions with confidence.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm">
            <FaEye className="text-4xl text-slate-700 mb-5" />
            <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
            <p className="text-gray-600 leading-7">
              Our vision is to become a trusted name in the real
              estate industry by creating a transparent, accessible,
              and user-focused property platform that brings people
              closer to their dream homes.
            </p>
          </div>

        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">
            Why Choose Aman Estate?
          </h2>
          <p className="text-gray-600">
            Making your property journey simple and convenient.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {[
            {
              icon: <FaSearch />,
              title: 'Easy Property Search',
              desc: 'Explore properties with convenient search and filtering options.',
            },
            {
              icon: <FaHome />,
              title: 'Quality Listings',
              desc: 'Discover properties available for rent and sale.',
            },
            {
              icon: <FaUsers />,
              title: 'User-Friendly Experience',
              desc: 'Enjoy a simple and smooth property browsing experience.',
            },
            {
              icon: <FaKey />,
              title: 'Personalized Listings',
              desc: 'Create an account and manage your own property listings.',
            },
            {
              icon: <FaCheckCircle />,
              title: 'Easy Management',
              desc: 'Add, update, and manage your property listings easily.',
            },
            {
              icon: <FaHandshake />,
              title: 'Our Commitment',
              desc: 'We aim to make every property search convenient and enjoyable.',
            },
          ].map((item, index) => (
            <div
              key={index}
              className="p-7 border rounded-xl hover:shadow-lg transition duration-300"
            >
              <div className="text-3xl text-slate-700 mb-5">
                {item.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3">
                {item.title}
              </h3>
              <p className="text-gray-600 leading-6">
                {item.desc}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* What We Offer */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">

          <img
            src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea"
            alt="Beautiful Property"
            className="w-full h-80 object-cover rounded-2xl"
          />

          <div>
            <h2 className="text-3xl font-bold mb-6">
              What We Offer
            </h2>

            <p className="text-gray-600 mb-6 leading-7">
              At Aman Estate, we provide a platform where users
              can discover properties and manage their listings
              with ease.
            </p>

            <ul className="space-y-4 text-gray-700">
              {[
                'Explore residential properties for sale.',
                'Find properties available for rent.',
                'View detailed property descriptions and images.',
                'Create and manage your own listings.',
                'Search properties according to your preferences.',
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <FaCheckCircle className="text-green-600 mt-1 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-slate-800 text-white text-center py-16 px-4">
        <h2 className="text-3xl md:text-4xl font-bold mb-5">
          Find Your Place, Build Your Future.
        </h2>

        <p className="text-gray-300 max-w-2xl mx-auto mb-8 leading-7">
          At Aman Estate, every property search is the beginning
          of a new opportunity. Let us make your journey simple
          and enjoyable.
        </p>

        <a
          href="/search"
          className="inline-block bg-white text-slate-800 px-8 py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
        >
          Explore Properties
        </a>
      </section>

    </div>
  );
}
