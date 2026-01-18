import React from 'react';
import { Link } from 'react-router-dom';
import { MdOutlineAddBox } from 'react-icons/md';

class PageLayoutFactory {
  static createLayout(type, props) {
    const layouts = {
      hero: () => <HeroLayout {...props} />,
      header: () => <PageHeader {...props} />,
      viewToggle: () => <ViewToggle {...props} />
    };

    const layout = layouts[type];
    if (!layout) {
      throw new Error(`Unknown layout type: ${type}`);
    }

    return layout();
  }
}

// Hero Section Layout
const HeroLayout = ({ title, subtitle, showWelcome = true }) => {
  if (!showWelcome) return null;

  return (
    <div className="flex flex-col items-center justify-center py-16 bg-gradient-to-r from-sky-100 to-blue-100 rounded-lg mb-8">
      <h1 className="text-5xl font-bold mb-4 text-sky-800">
        {title || 'Welcome to the Book Store'}
      </h1>
      <p className="text-xl text-gray-700">
        {subtitle || 'Explore your favorite books here!'}
      </p>
    </div>
  );
};

// Page Header Layout
const PageHeader = ({ title, showAddButton = true, addButtonLink = '/books/create' }) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
      {showAddButton && (
        <Link
          to={addButtonLink}
          className="flex items-center gap-2 bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 transition-colors"
        >
          <MdOutlineAddBox className="text-2xl" />
          <span>Add Book</span>
        </Link>
      )}
    </div>
  );
};

// View Toggle Layout
const ViewToggle = ({ currentView, onViewChange, views = ['table', 'card', 'list'] }) => {
  const viewLabels = {
    table: 'Table View',
    card: 'Card View',
    list: 'List View'
  };

  return (
    <div className="flex justify-center items-center gap-x-4 mb-6">
      {views.map((view) => (
        <button
          key={view}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            currentView === view
              ? 'bg-sky-600 text-white shadow-lg'
              : 'bg-sky-200 text-gray-700 hover:bg-sky-300'
          }`}
          onClick={() => onViewChange(view)}
        >
          {viewLabels[view] || view}
        </button>
      ))}
    </div>
  );
};

export { PageLayoutFactory, HeroLayout, PageHeader, ViewToggle };