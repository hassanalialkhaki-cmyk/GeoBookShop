import React from 'react';

class BookFormFactory {
  static createForm(type, props) {
    const forms = {
      edit: () => <EditBookForm {...props} />,
      create: () => <CreateBookForm {...props} />,
      view: () => <ViewBookForm {...props} />
    };

    const form = forms[type];
    if (!form) {
      throw new Error(`Unknown form type: ${type}`);
    }

    return form();
  }
}

const BookFormField = ({ 
  label, 
  value, 
  onChange, 
  type = 'text',
  errors,
  required = false,
  placeholder,
  disabled = false,
  ...props 
}) => {
  return (
    <div className='my-4'>
      <label className='text-xl mr-4 text-gray-500'>
        {label} {required && <span className='text-red-500'>*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`border-2 px-4 py-2 w-full ${
          errors && errors.length > 0 ? 'border-red-500' : 'border-gray-500'
        } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        placeholder={placeholder}
        {...props}
      />
      {errors && errors.length > 0 && (
        <div className="text-red-500 text-sm mt-1">
          {errors.map((error, index) => (
            <div key={index}>{error}</div>
          ))}
        </div>
      )}
    </div>
  );
};

const EditBookForm = ({ formData, errors, updateField, onSubmit, loading }) => {
  return (
    <div className="flex flex-col border-2 border-sky-400 rounded-xl w-[600px] p-4 mx-auto">
      <BookFormField
        label="Title"
        value={formData.title}
        onChange={(e) => updateField('title', e.target.value)}
        errors={errors.title}
        required
        placeholder="Enter book title"
      />

      <BookFormField
        label="Author"
        value={formData.author}
        onChange={(e) => updateField('author', e.target.value)}
        errors={errors.author}
        required
        placeholder="Enter author name"
      />

      <BookFormField
        label="Publish Year"
        type="number"
        value={formData.publishYear}
        onChange={(e) => updateField('publishYear', e.target.value)}
        errors={errors.publishYear}
        required
        placeholder="Enter publish year"
        min="1000"
        max={new Date().getFullYear() + 1}
      />

      <BookFormField
        label="Price"
        type="number"
        value={formData.price || ''}
        onChange={(e) => updateField('price', e.target.value)}
        errors={errors.price}
        placeholder="Enter price (optional)"
        min="0"
        step="0.01"
      />

      <div className='my-4'>
        <label className='text-xl mr-4 text-gray-500'>Description</label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => updateField('description', e.target.value)}
          className='border-2 border-gray-500 px-4 py-2 w-full'
          placeholder='Enter book description (optional)'
          rows='4'
        />
      </div>

      <button
        className='p-2 bg-sky-300 m-8 hover:bg-sky-400 transition-colors rounded disabled:bg-gray-300 disabled:cursor-not-allowed'
        onClick={onSubmit}
        disabled={loading}
      >
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
};

const CreateBookForm = EditBookForm; // Reuse the same form

const ViewBookForm = ({ bookData }) => {
  return (
    <div className="flex flex-col border-2 border-sky-400 rounded-xl w-[600px] p-4 mx-auto">
      <BookFormField
        label="Title"
        value={bookData.title}
        disabled
      />
      <BookFormField
        label="Author"
        value={bookData.author}
        disabled
      />
      <BookFormField
        label="Publish Year"
        value={bookData.publishYear}
        disabled
      />
      {bookData.price && (
        <BookFormField
          label="Price"
          value={`$${bookData.price}`}
          disabled
        />
      )}
      {bookData.description && (
        <div className='my-4'>
          <label className='text-xl mr-4 text-gray-500'>Description</label>
          <textarea
            value={bookData.description}
            disabled
            className='border-2 border-gray-500 px-4 py-2 w-full bg-gray-100'
            rows='4'
          />
        </div>
      )}
    </div>
  );
};

export { BookFormFactory, BookFormField };