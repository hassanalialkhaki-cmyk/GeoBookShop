import React from 'react';
import { Link } from 'react-router-dom';
import { AiOutlineEdit } from 'react-icons/ai';
import { BsInfoCircle } from 'react-icons/bs';
import { MdOutlineDelete } from 'react-icons/md';

class BookDisplayFactory {
  static createDisplay(type, props) {
    const displays = {
      detail: () => <BookDetailDisplay {...props} />,
      card: () => <BookCardDisplay {...props} />,
      table: () => <BookTableDisplay {...props} />,
      list: () => <BookListDisplay {...props} />
    };

    const display = displays[type];
    if (!display) {
      throw new Error(`Unknown display type: ${type}`);
    }

    return display();
  }
}

// Book Detail Display Component
const BookDetailDisplay = ({ book }) => {
  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : 'N/A';
  };

  const fields = [
    { label: 'Title', value: book.title },
    { label: 'Author', value: book.author },
    { label: 'Publish Year', value: book.publishYear },
    { label: 'Price', value: book.price ? `$${book.price}` : 'N/A' },
    { label: 'Description', value: book.description || 'No description available' },
    { label: 'Owner', value: book.owner?.username || book.owner?.email || 'Unknown' },
    { label: 'Created At', value: formatDate(book.createdAt) },
    { label: 'Last Updated', value: formatDate(book.updatedAt) }
  ];

  return (
    <div className='flex flex-col border-2 border-sky-400 rounded-xl w-fit p-6 shadow-lg'>
      {fields.map((field, index) => (
        <div key={index} className='my-3 flex'>
          <span className='text-xl mr-4 text-gray-600 font-semibold min-w-[150px]'>
            {field.label}:
          </span>
          <span className='text-lg text-gray-800'>{field.value}</span>
        </div>
      ))}
      
      <div className='flex gap-4 mt-6'>
        <Link
          to={`/books/edit/${book._id}`}
          className='bg-yellow-500 text-white px-6 py-2 rounded hover:bg-yellow-600 transition-colors'
        >
          Edit Book
        </Link>
        <Link
          to={`/books/delete/${book._id}`}
          className='bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600 transition-colors'
        >
          Delete Book
        </Link>
      </div>
    </div>
  );
};

// Book Card Display Component
const BookCardDisplay = ({ books }) => {
  return (
    <div className='grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
      {books.map((book) => (
        <div
          key={book._id}
          className='border-2 border-gray-500 rounded-lg px-4 py-4 m-4 relative hover:shadow-xl transition-shadow'
        >
          <h2 className='absolute top-1 right-2 px-4 py-1 bg-red-300 rounded-lg'>
            {book.publishYear}
          </h2>
          <h4 className='my-2 text-gray-500'>{book._id}</h4>
          <div className='flex justify-start items-center gap-x-2'>
            <h2 className='text-xl font-bold'>{book.title}</h2>
          </div>
          <div className='flex justify-start items-center gap-x-2'>
            <h2 className='text-lg text-gray-600'>{book.author}</h2>
          </div>
          {book.price && (
            <div className='flex justify-start items-center gap-x-2 mt-2'>
              <span className='text-lg font-semibold text-green-600'>${book.price}</span>
            </div>
          )}
          <div className='flex justify-between items-center gap-x-2 mt-4 p-4'>
            <Link to={`/books/details/${book._id}`}>
              <BsInfoCircle className='text-2xl text-green-800 hover:text-black' />
            </Link>
            <Link to={`/books/edit/${book._id}`}>
              <AiOutlineEdit className='text-2xl text-yellow-600 hover:text-black' />
            </Link>
            <Link to={`/books/delete/${book._id}`}>
              <MdOutlineDelete className='text-2xl text-red-600 hover:text-black' />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
};

// Book Table Display Component
const BookTableDisplay = ({ books }) => {
  return (
    <table className='w-full border-separate border-spacing-2'>
      <thead>
        <tr>
          <th className='border border-slate-600 rounded-md'>No</th>
          <th className='border border-slate-600 rounded-md'>Title</th>
          <th className='border border-slate-600 rounded-md max-md:hidden'>Author</th>
          <th className='border border-slate-600 rounded-md max-md:hidden'>Publish Year</th>
          <th className='border border-slate-600 rounded-md max-md:hidden'>Price</th>
          <th className='border border-slate-600 rounded-md'>Operations</th>
        </tr>
      </thead>
      <tbody>
        {books.map((book, index) => (
          <tr key={book._id} className='h-8'>
            <td className='border border-slate-700 rounded-md text-center'>
              {index + 1}
            </td>
            <td className='border border-slate-700 rounded-md text-center'>
              {book.title}
            </td>
            <td className='border border-slate-700 rounded-md text-center max-md:hidden'>
              {book.author}
            </td>
            <td className='border border-slate-700 rounded-md text-center max-md:hidden'>
              {book.publishYear}
            </td>
            <td className='border border-slate-700 rounded-md text-center max-md:hidden'>
              {book.price ? `$${book.price}` : 'N/A'}
            </td>
            <td className='border border-slate-700 rounded-md text-center'>
              <div className='flex justify-center gap-x-4'>
                <Link to={`/books/details/${book._id}`}>
                  <BsInfoCircle className='text-2xl text-green-800' />
                </Link>
                <Link to={`/books/edit/${book._id}`}>
                  <AiOutlineEdit className='text-2xl text-yellow-600' />
                </Link>
                <Link to={`/books/delete/${book._id}`}>
                  <MdOutlineDelete className='text-2xl text-red-600' />
                </Link>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// Book List Display Component
const BookListDisplay = ({ books }) => {
  return (
    <div className='flex flex-col gap-4'>
      {books.map((book) => (
        <div
          key={book._id}
          className='border-2 border-gray-300 rounded-lg p-4 flex justify-between items-center hover:shadow-lg transition-shadow'
        >
          <div className='flex-1'>
            <h3 className='text-xl font-bold'>{book.title}</h3>
            <p className='text-gray-600'>{book.author}</p>
            <p className='text-sm text-gray-500'>Published: {book.publishYear}</p>
            {book.price && (
              <p className='text-lg font-semibold text-green-600 mt-2'>${book.price}</p>
            )}
          </div>
          <div className='flex gap-x-4'>
            <Link to={`/books/details/${book._id}`}>
              <BsInfoCircle className='text-2xl text-green-800 hover:text-black' />
            </Link>
            <Link to={`/books/edit/${book._id}`}>
              <AiOutlineEdit className='text-2xl text-yellow-600 hover:text-black' />
            </Link>
            <Link to={`/books/delete/${book._id}`}>
              <MdOutlineDelete className='text-2xl text-red-600 hover:text-black' />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
};

export { BookDisplayFactory, BookDetailDisplay, BookCardDisplay, BookTableDisplay, BookListDisplay };