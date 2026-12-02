import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, Search, Star, Upload, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import useAdminCollection from '../../../hooks/useAdminCollection';
import { adminRequest } from '../../../services/adminService';
import { BarcodeImage } from '../../../components/common/CodeImages';
import { AdminButton, AdminField, AdminModal, AdminPageHeader, AdminTable, ConfirmModal, FormError, ModalClose, RowAction, TableMessage } from '../../../components/fragments/admin/AdminUI';
import { cellClass, inputClass, pageClass, rowClass } from '../../../components/fragments/admin/adminStyles';

const emptyForm = { bookCode: '', barCode: '', title: '', author: '', publisher: '', synopsis: '', stock: 1, genreIds: [] };

const BookCover = ({ book }) => {
    const [failed, setFailed] = useState(false);
    const path = book.coverImage;
    const src = path?.startsWith('http') ? path : path ? `http://localhost:5000/uploads/covers/${path}` : null;
    return src && !failed
        ? <img src={src} alt={`Cover ${book.title}`} onError={() => setFailed(true)} className="aspect-3/4 w-full max-w-60 shrink-0 rounded-l-md rounded-r-2xl object-cover shadow-xl" />
        : <div className="relative flex aspect-3/4 w-full max-w-60 shrink-0 items-end overflow-hidden rounded-l-md rounded-r-2xl bg-[#1f5a3d] p-6 shadow-xl"><span className="absolute inset-y-0 left-0 w-2.5 bg-black/20" /><span className="font-display text-3xl leading-tight text-[#f6f4ee]">{book.title || 'Cover buku'}</span></div>;
};

const GenrePicker = ({ genres, selectedIds, onToggle, disabled, loading }) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const handleOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false);
            }
        };
        const handleKey = (event) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    const filtered = genres.filter((genre) =>
        genre.name.toLowerCase().includes(query.trim().toLowerCase())
    );

    return (
        <div ref={containerRef} className="relative">
            <button
                id="book-genres"
                type="button"
                disabled={disabled}
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => {
                    setOpen((prev) => !prev);
                    setQuery('');
                }}
                className={`${inputClass} flex cursor-pointer items-center justify-between text-left ${open ? 'border-[#1f5a3d] ring-2 ring-[#1f5a3d]/15' : ''}`}
            >
                <span className={selectedIds.length ? 'font-semibold text-[#14231b]' : 'text-[#55645b]'}>
                    {loading
                        ? 'Memuat genre...'
                        : selectedIds.length
                            ? `${selectedIds.length} genre dipilih — klik untuk tambah / ubah`
                            : '+ Pilih genre buku'}
                </span>
                <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`shrink-0 text-[#55645b] transition-transform duration-200 ${open ? 'rotate-180 text-[#1f5a3d]' : ''}`}
                />
            </button>

            {open && !disabled && (
                <div className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-[#d6e2da] bg-white shadow-[0_18px_40px_rgba(20,35,27,0.16)]">
                    <div className="flex items-center gap-2 border-b border-[#ece9df] bg-[#fbfaf6] px-3.5 py-2.5">
                        <Search size={15} className="shrink-0 text-[#55645b]" aria-hidden="true" />
                        <input
                            type="text"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Cari genre..."
                            autoFocus
                            className="w-full bg-transparent text-sm text-[#14231b] placeholder:text-[#7a857e] focus:outline-none"
                        />
                        {query && (
                            <button
                                type="button"
                                aria-label="Hapus pencarian genre"
                                onClick={() => setQuery('')}
                                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-[#55645b] hover:bg-[#e3ede6]"
                            >
                                <X size={13} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <ul role="listbox" aria-multiselectable="true" className="digilib-scroll m-0 grid max-h-56 list-none grid-cols-1 gap-1 overflow-y-auto p-2 sm:grid-cols-2">
                        {filtered.length === 0 ? (
                            <li className="col-span-full px-3 py-4 text-center text-xs text-[#55645b]">Genre tidak ditemukan.</li>
                        ) : (
                            filtered.map((genre) => {
                                const isSelected = selectedIds.includes(genre.id);
                                return (
                                    <li key={genre.id} role="option" aria-selected={isSelected}>
                                        <button
                                            type="button"
                                            onClick={() => onToggle(genre.id)}
                                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                                                isSelected
                                                    ? 'bg-[#e3ede6] font-bold text-[#1f5a3d]'
                                                    : 'font-medium text-[#3d4b43] hover:bg-[#f6f4ee]'
                                            }`}
                                        >
                                            <span className="truncate">{genre.name}</span>
                                            <span
                                                className={`inline-flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                                    isSelected
                                                        ? 'border-[#1f5a3d] bg-[#1f5a3d] text-white'
                                                        : 'border-[#cfcbbd] bg-white'
                                                }`}
                                            >
                                                {isSelected && <Check size={13} strokeWidth={2.5} aria-hidden="true" />}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};

const DataBuku = () => {
    useDocumentTitle('Data Buku');
    const { data: books, loading, error: loadError, refresh } = useAdminCollection('/books');
    const { data: genres, loading: genresLoading, error: genresError, refresh: refreshGenres } = useAdminCollection('/genres');
    const [modal, setModal] = useState(null);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [coverFile, setCoverFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [pinning, setPinning] = useState(null);
    const [error, setError] = useState('');
    const fileInput = useRef(null);
    const isEdit = modal === 'edit';
    const close = () => { if (!busy) { setModal(null); setError(''); setCoverFile(null); } };
    const openForm = book => {
        setSelected(book || null);
        setForm(book ? { bookCode: book.bookCode, barCode: book.barCode || '', title: book.title, author: book.author, publisher: book.publisher || '', synopsis: book.synopsis || '', stock: book.stock, genreIds: book.genres?.map(genre => genre.id) || [] } : { ...emptyForm, genreIds: [] });
        setCoverFile(null); setError(''); setModal(book ? 'edit' : 'add');
    };
    const open = (mode, book) => { setSelected(book); setError(''); setModal(mode); };
    const change = ({ target }) => setForm(current => ({ ...current, [target.name]: target.value }));
    const toggleGenre = (id) => setForm(current => ({
        ...current,
        genreIds: current.genreIds.includes(id)
            ? current.genreIds.filter(value => value !== id)
            : [...current.genreIds, id],
    }));

    const submit = async event => {
        event.preventDefault();
        if (busy) return;
        setBusy(true); setError('');
        const payload = new FormData();
        ['bookCode', 'barCode', 'title', 'author', 'publisher', 'synopsis'].forEach(key => payload.append(key, form[key]));
        payload.append('stock', Number(form.stock));
        payload.append('genreIds', JSON.stringify(form.genreIds));
        if (coverFile) payload.append('coverImage', coverFile);
        try {
            await adminRequest(isEdit ? `/books/${selected.id}` : '/books', { method: isEdit ? 'PUT' : 'POST', body: payload });
            setModal(null); refresh(); toast.success(isEdit ? 'Data buku berhasil diperbarui!' : 'Buku baru berhasil ditambahkan!');
        } catch (requestError) { setError(requestError.message); }
        finally { setBusy(false); }
    };
    const remove = async () => {
        if (busy) return;
        setBusy(true); setError('');
        try { await adminRequest(`/books/${selected.id}`, { method: 'DELETE' }); setModal(null); refresh(); toast.success('Buku berhasil dihapus!'); }
        catch (requestError) { setError(requestError.message); }
        finally { setBusy(false); }
    };
    const toggleRecommend = async book => {
        if (pinning !== null) return;
        setPinning(book.id);
        try { await adminRequest(`/books/${book.id}/recommend`, { method: 'PUT' }); refresh(); toast.success('Status rekomendasi diperbarui'); }
        catch (requestError) { toast.error(requestError.message); }
        finally { setPinning(null); }
    };

    return (
        <div className={pageClass}>
            <AdminPageHeader title="Manajemen data buku" description="Kelola koleksi buku perpustakaan DigiLib."><AdminButton onClick={() => openForm()}><Plus size={18} aria-hidden="true" />Tambah buku</AdminButton></AdminPageHeader>
            <AdminTable label="Data buku" headers={['Pin', 'Kode', 'Judul dan genre', 'Stok', 'Aksi']}>
                {loading || loadError || books.length === 0 ? <TableMessage columns={5} loading={loading} error={loadError} onRetry={refresh} empty="Belum ada buku dalam koleksi." /> : books.map(book => (
                    <tr key={book.id} className={rowClass}>
                        <td className={`${cellClass} text-center`}><button type="button" onClick={() => toggleRecommend(book)} disabled={pinning !== null} aria-pressed={book.isRecommended} aria-label={`${book.isRecommended ? 'Hapus dari' : 'Jadikan'} pilihan editor: ${book.title}`} className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#1f5a3d] disabled:opacity-50 ${book.isRecommended ? 'bg-[#f8ebc8] text-[#b7791f]' : 'text-[#a9a99b] hover:bg-[#f8ebc8]'}`}><Star size={22} strokeWidth={1.8} fill={book.isRecommended ? 'currentColor' : 'none'} aria-hidden="true" /></button></td>
                        <td className={`${cellClass} font-bold`}>{book.bookCode}</td>
                        <td className={cellClass}><button type="button" onClick={() => open('detail', book)} className="cursor-pointer text-left text-[15px] font-extrabold hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-[#1f5a3d]">{book.title}</button><div className="mt-1.5 flex flex-wrap gap-1.5">{book.genres?.map(genre => <span key={genre.id} className="rounded-full bg-[#e3ede6] px-2.5 py-0.5 text-[11px] font-bold text-[#1f5a3d]">{genre.name}</span>)}</div></td>
                        <td className={`${cellClass} text-[15px] font-extrabold`}>{book.stock}</td>
                        <td className={`${cellClass} text-right whitespace-nowrap`}><RowAction onClick={() => open('detail', book)}>Detail</RowAction><RowAction tone="blue" onClick={() => openForm(book)}>Edit</RowAction><RowAction tone="red" onClick={() => open('delete', book)}>Hapus</RowAction></td>
                    </tr>
                ))}
            </AdminTable>

            {(modal === 'add' || isEdit) && <AdminModal title={isEdit ? 'Edit data buku' : 'Tambah buku baru'} onClose={close} busy={busy}>
                <form onSubmit={submit} className="flex flex-col gap-3.5">
                    <FormError message={error} />
                    <AdminField label="Genre" htmlFor="book-genres">
                        <GenrePicker
                            genres={genres}
                            selectedIds={form.genreIds}
                            onToggle={toggleGenre}
                            disabled={busy || genresLoading || Boolean(genresError)}
                            loading={genresLoading}
                        />
                        {genresError && <div role="alert" className="text-sm text-[#8a1f11]">{genresError} <button type="button" onClick={refreshGenres} className="cursor-pointer font-bold underline">Coba lagi</button></div>}
                        {form.genreIds.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-2">
                                {form.genreIds.map(id => (
                                    <span key={id} className="inline-flex items-center gap-2 rounded-full bg-[#1f5a3d] py-1.5 pr-2 pl-3.5 text-xs font-bold text-white">
                                        {genres.find(genre => genre.id === id)?.name || `Genre ${id}`}
                                        <button type="button" aria-label={`Hapus genre ${genres.find(genre => genre.id === id)?.name || id}`} disabled={busy} onClick={() => toggleGenre(id)} className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full bg-white/20 hover:bg-white/35">
                                            <X size={13} aria-hidden="true" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </AdminField>
                    <div className="grid gap-3.5 sm:grid-cols-3"><AdminField label="Kode buku" htmlFor="book-code"><input id="book-code" name="bookCode" required value={form.bookCode} onChange={change} disabled={busy || isEdit} placeholder="Misal: AA-001" className={inputClass} /></AdminField><AdminField label="Barcode / ISBN" htmlFor="book-barcode"><input id="book-barcode" name="barCode" value={form.barCode} onChange={change} disabled={busy} placeholder={isEdit ? 'Misal: 2000000000015' : 'Otomatis jika dikosongkan'} className={inputClass} /></AdminField><AdminField label="Stok" htmlFor="book-stock"><input id="book-stock" name="stock" type="number" min="1" step="1" required value={form.stock} onChange={change} disabled={busy} className={inputClass} /></AdminField></div>
                    <AdminField label="Judul buku" htmlFor="book-title"><input id="book-title" name="title" required value={form.title} onChange={change} disabled={busy} placeholder="Misal: Laskar Pelangi" className={inputClass} /></AdminField>
                    <div className="grid gap-3.5 sm:grid-cols-2"><AdminField label="Penulis" htmlFor="book-author"><input id="book-author" name="author" required value={form.author} onChange={change} disabled={busy} placeholder="Misal: Andrea Hirata" className={inputClass} /></AdminField><AdminField label="Penerbit" htmlFor="book-publisher"><input id="book-publisher" name="publisher" value={form.publisher} onChange={change} disabled={busy} placeholder="Misal: Bentang Pustaka" className={inputClass} /></AdminField></div>
                    <AdminField label="Cover buku" htmlFor="book-cover"><div className="flex flex-wrap items-center gap-4 rounded-[14px] border-[1.5px] border-dashed border-[#9db8a8] bg-[#f4f8f5] px-4 py-3.5"><span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e3ede6] text-[#1f5a3d]"><Upload size={22} aria-hidden="true" /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold wrap-anywhere">{coverFile?.name || (isEdit && selected.coverImage ? 'Ganti gambar cover' : 'Unggah gambar cover')}</p><p className="text-xs text-[#55645b]">JPG, PNG, atau WebP{isEdit && ' · Kosongkan untuk mempertahankan cover'}</p></div><input ref={fileInput} id="book-cover" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => setCoverFile(event.target.files?.[0] || null)} className="sr-only" tabIndex={-1} /><AdminButton compact onClick={() => fileInput.current.click()} disabled={busy}>Pilih file</AdminButton></div></AdminField>
                    <AdminField label="Sinopsis" htmlFor="book-synopsis"><textarea id="book-synopsis" name="synopsis" rows={3} value={form.synopsis} onChange={change} disabled={busy} placeholder="Tuliskan ringkasan cerita atau deskripsi singkat mengenai buku ini" className={`${inputClass} digilib-scroll h-auto resize-y py-3`} /></AdminField>
                    <div className="mt-1 flex justify-end gap-3"><AdminButton variant="secondary" onClick={close} disabled={busy}>Batal</AdminButton><AdminButton type="submit" disabled={busy || genresLoading || Boolean(genresError)}>{busy ? 'Menyimpan...' : 'Simpan buku'}</AdminButton></div>
                </form>
            </AdminModal>}

            {modal === 'detail' && selected && <AdminModal title={selected.title} onClose={close} size="detail" bare>
                <div className="flex flex-col md:h-[min(640px,84svh)] md:flex-row">
                    <div className="flex shrink-0 flex-col items-center justify-between gap-5 bg-[#e3ede6] p-7 md:w-84">
                        <div className="flex flex-1 items-center justify-center">
                            <BookCover key={selected.id} book={selected} />
                        </div>
                        <BarcodeImage
                            value={selected.barCode || selected.bookCode}
                            label={`Barcode ${selected.title}`}
                            filename={`barcode-${selected.bookCode}`}
                        />
                    </div>
                    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-6 sm:p-9">
                        <ModalClose onClick={close} className="absolute top-3 right-3" />
                        <div className="flex shrink-0 flex-col gap-1.5 pr-10">
                            <p className="text-xs font-bold tracking-[0.12em] text-[#55645b]">
                                {selected.bookCode}{selected.barCode ? ` · Barcode: ${selected.barCode}` : ''}
                            </p>
                            <h3 className="font-display text-[40px] leading-[1.04] font-normal wrap-anywhere">{selected.title}</h3>
                            <p className="text-[15px] text-[#3d4b43]">Penulis: <strong className="text-[#1f5a3d]">{selected.author}</strong></p>
                        </div>
                        {selected.genres?.length > 0 && (
                            <div className="flex shrink-0 flex-wrap gap-2">
                                {selected.genres.map(genre => (
                                    <span key={genre.id} className="rounded-full bg-[#e3ede6] px-3.5 py-1 text-xs font-bold text-[#1f5a3d]">{genre.name}</span>
                                ))}
                            </div>
                        )}
                        <div className="flex shrink-0 items-center justify-between gap-4 rounded-[18px] border border-[#e4e1d6] bg-[#fbfaf6] px-5 py-4">
                            <div>
                                <p className="text-xs font-semibold text-[#55645b]">Penerbit</p>
                                <strong className="text-[15px]">{selected.publisher || '-'}</strong>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-semibold text-[#55645b]">Sisa stok</p>
                                <p className="font-display text-[32px] leading-none text-[#1f5a3d]">{selected.stock}</p>
                            </div>
                        </div>
                        <div className="flex min-h-0 flex-1 flex-col">
                            <h4 className="mb-2 shrink-0 text-[15px] font-extrabold">Sinopsis</h4>
                            <div className="digilib-scroll max-h-56 flex-1 overflow-y-auto rounded-2xl border border-[#ece9df] bg-[#fbfaf6]/65 px-4 py-3.5 md:max-h-none">
                                <p className="text-sm leading-[1.75] whitespace-pre-line text-[#3d4b43]">{selected.synopsis || 'Tidak ada sinopsis.'}</p>
                            </div>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-3 pt-1">
                            <AdminButton onClick={() => openForm(selected)}>Edit buku</AdminButton>
                            <AdminButton variant="secondary" onClick={close}>Tutup</AdminButton>
                        </div>
                    </div>
                </div>
            </AdminModal>}
            {modal === 'delete' && selected && <ConfirmModal name={selected.title} onClose={close} onConfirm={remove} busy={busy} error={error} />}
        </div>
    );
};

export default DataBuku;
