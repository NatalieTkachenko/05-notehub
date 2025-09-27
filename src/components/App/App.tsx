import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useDebouncedCallback } from 'use-debounce';
import { fetchNotes } from '../../services/noteService';
import type { FetchNotesResponse } from '../../services/noteService';
import NoteList from '../NoteList/NoteList';
import css from './App.module.css';
import Pagination from '../Pagination/Pagination';
import Modal from '../Modal/Modal';
import SearchBox from '../SearchBox/SearchBox';
import Loader from '../Loader/Loader';
import NoteForm from '../NoteForm/NoteForm';

function App() {
  const [search, setSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [modalIsOpen, setModalIsOpen] = useState<boolean>(false);
  const { data, isLoading } = useQuery<FetchNotesResponse>({
    queryKey: ['noteList', search, page],
    queryFn: () => fetchNotes(search, page),
    placeholderData: keepPreviousData,
  });

  const handlePageClick = (event: { selected: number }) => {
    setPage(event.selected + 1);
    console.log(event.selected + 1);
  };

  const handleSearch = useDebouncedCallback((query: string): void => {
    console.log("I've got a query", query);
    if (query !== search) {
      setSearch(query);
      setPage(1);
    }
  }, 400);

  const closeModal = () => setModalIsOpen(false);
  const openModal = () => setModalIsOpen(true);

  return (
    <>
      <div className={css.app}>
        <header className={css.toolbar}>
          <SearchBox onSearch={handleSearch} defaultValue={search} />

          {(data?.notes?.length ?? 0) > 0 && (
            <Pagination
              pageCount={data!.totalPages}
              onPageChange={handlePageClick}
              forcePage={page - 1}
            />
          )}
          <button className={css.button} onClick={openModal}>
            Create note +
          </button>
          {modalIsOpen && (
            <Modal onClose={closeModal}>
              <NoteForm modalClose={closeModal} />
            </Modal>
          )}
        </header>
        {isLoading && <Loader />}
        <Toaster />
        {(data?.notes?.length ?? 0) > 0 && <NoteList notes={data!.notes} />}
      </div>
    </>
  );
}

export default App;
