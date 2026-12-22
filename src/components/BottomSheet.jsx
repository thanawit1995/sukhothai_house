import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Send, Image as ImageIcon, Edit3, Trash2, ZoomIn, Loader2, AlertCircle } from 'lucide-react';
import { IMAGE_FILE_ACCEPT, processUploadedImage } from '../utils/imageUpload';

export default function BottomSheet({ 
  isOpen, 
  onClose, 
  title, 
  subtitle, 
  badge, 
  image, 
  specs = [], 
  notes = [], 
  onAddNote, 
  currentUser,
  onImageClick,
  onEditHotspot,
  onDeleteHotspot
}) {
  const [newNoteText, setNewNoteText] = useState('');
  const [noteImagePreview, setNoteImagePreview] = useState(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [noteError, setNoteError] = useState('');
  const fileInputRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const isJob = currentUser === 'JOB';

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Handle escape key & reset draft when closed
  useEffect(() => {
    if (!isOpen) {
      setNewNoteText('');
      setNoteImagePreview(null);
      setIsProcessingImage(false);
      setNoteError('');
      return undefined;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    const prevOverflow = document.body.style.overflow;
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNoteImageChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setNoteError('');
    setIsProcessingImage(true);
    try {
      const result = await processUploadedImage(file);
      setNoteImagePreview(result);
    } catch (err) {
      setNoteError(err?.message || 'ไม่สามารถอ่านไฟล์รูปภาพได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSubmitNote = async (e) => {
    e.preventDefault();
    if (isProcessingImage || isSaving) return;
    if (!newNoteText.trim() && !noteImagePreview) return;
    const attachments = noteImagePreview
      ? [{ type: 'image', url: noteImagePreview, label: 'รูปประกอบโน้ต' }]
      : [];
    setIsSaving(true);
    try {
      await onAddNote({
        content: newNoteText.trim() || 'แนบรูปภาพประกอบ',
        createdBy: currentUser,
        title: title || 'โน้ตจุดสำคัญ',
        attachments,
        createdAt: new Date().toISOString()
      });
      setNewNoteText('');
      setNoteImagePreview(null);
      setNoteError('');
    } catch (err) {
      setNoteError(err?.message || 'ไม่สามารถบันทึกโน้ตได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  const content = (
    <div className="fixed inset-0 z-[9999] flex flex-col justify-end">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-stone-950/70 backdrop-blur-xs transition-opacity animate-fade-in"
      />

      {/* Sheet Modal Container */}
      <div className="relative z-10 w-full max-w-md sm:max-w-xl mx-auto bg-white dark:bg-stone-900 rounded-t-3xl shadow-2xl border-t border-stone-200 dark:border-stone-800 max-h-[85dvh] landscape:max-h-[92dvh] flex flex-col animate-slide-up">
        
        {/* Swipe Handle Indicator */}
        <div className="pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing" onClick={onClose}>
          <div className="w-12 h-1.5 bg-stone-300 dark:bg-stone-700 rounded-full" />
        </div>

        {/* Sheet Header */}
        <div className="px-5 py-3 border-b border-stone-100 dark:border-stone-800 flex items-start justify-between">
          <div className="min-w-0 flex-1 pr-2">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {badge && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                  {badge}
                </span>
              )}
              <span className="text-xs text-stone-400 dark:text-stone-500 font-mono truncate">{subtitle}</span>
            </div>
            <h3 className="text-base font-bold text-stone-800 dark:text-stone-100 leading-tight">
              {title}
            </h3>
          </div>
          
          <div className="flex items-center gap-1 shrink-0">
            {onEditHotspot && (
              <button
                onClick={onEditHotspot}
                className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center active:scale-90"
                title="แก้ไขจุดนี้"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}

            {onDeleteHotspot && (
              <button
                onClick={onDeleteHotspot}
                className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 flex items-center justify-center active:scale-90"
                title="ลบจุดนี้"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-100 active:scale-90"
              aria-label="ปิดหน้าต่าง"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          
          {/* Optional Illustration / Blueprint snippet (Clickable for full image & download - Req 2) */}
          {image && (
            <div 
              onClick={() => onImageClick && onImageClick(image, title)}
              className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm max-h-48 bg-stone-100 dark:bg-stone-950 relative group cursor-pointer"
              title="แตะเพื่อดูภาพขนาดเต็ม & บันทึกลงเครื่อง"
            >
              <img src={image} alt={title} className="w-full h-full object-contain mx-auto" />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] bg-black/60 text-white px-2.5 py-1 rounded-full flex items-center gap-1">
                  <ZoomIn className="w-3 h-3" /> ดูรูปเต็ม & เซฟ
                </span>
              </div>
            </div>
          )}

          {/* Technical Specifications */}
          {specs.length > 0 && (
            <div className="bg-stone-50 dark:bg-stone-950 rounded-2xl p-3.5 border border-stone-200/80 dark:border-stone-800 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <span>📐</span> สเปกตามแบบก่อสร้าง
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {specs.map((s, idx) => (
                  <div key={idx} className="bg-white dark:bg-stone-900 p-2 rounded-xl border border-stone-200 dark:border-stone-800">
                    <span className="text-stone-400 dark:text-stone-500 text-[10px] block">{s.label}</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-100">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contextual Notes Thread */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center justify-between">
              <span>💬 บันทึกและไอเดียสำหรับจุดนี้</span>
              <span className="text-[10px] font-normal text-stone-400 dark:text-stone-500">{notes.length} รายการ</span>
            </h4>

            {notes.length === 0 ? (
              <div className="text-center py-6 text-xs text-stone-400 dark:text-stone-500 bg-stone-50 dark:bg-stone-950 rounded-2xl border border-dashed border-stone-200 dark:border-stone-800">
                ยังไม่มีโน้ตในจุดนี้ พิมพ์เพิ่มด้านล่างได้เลยครับ
              </div>
            ) : (
              <div className="space-y-2">
                {notes.map((note) => (
                  <div 
                    key={note.id || Math.random()} 
                    className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200/60 dark:border-stone-800 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className={`font-bold px-2 py-0.2 rounded-full ${
                        note.createdBy === 'JOB' 
                          ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300' 
                          : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                      }`}>
                        {note.createdBy === 'JOB' ? '👔 JOB' : '🌸 Pealpeal'}
                      </span>
                      <span className="text-stone-400 dark:text-stone-500">
                        {note.createdAt ? new Date(note.createdAt).toLocaleDateString('th-TH', { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <p className="text-stone-700 dark:text-stone-200 text-xs leading-relaxed">
                      {note.content}
                    </p>
                    {note.attachments && note.attachments.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 pt-1.5">
                        {note.attachments.map((att, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => onImageClick && onImageClick(att.url, att.label || note.title || title)}
                            className="relative rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 h-24 group cursor-pointer active:scale-98 transition-transform"
                            title="แตะเพื่อขยายดูรูปภาพ"
                          >
                            <img src={att.url} alt={att.label || 'รูปประกอบ'} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-[10px] bg-black/70 text-white px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                                <ZoomIn className="w-3 h-3" /> ขยายดู
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Bottom Input Field for Adding Quick Note */}
        <div className="p-3 border-t border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 pb-[max(env(safe-area-inset-bottom),14px)] space-y-2">
          {noteError && (
            <div className="flex items-start gap-1.5 px-3 py-2 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{noteError}</span>
            </div>
          )}

          {noteImagePreview && (
            <div className="flex items-center gap-2 bg-white dark:bg-stone-900 p-1.5 rounded-2xl border border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={() => onImageClick && onImageClick(noteImagePreview, 'ตัวอย่างรูปที่กำลังแนบ')}
                className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-stone-200 dark:border-stone-700"
                title="แตะเพื่อดูรูปขนาดเต็ม"
              >
                <img src={noteImagePreview} alt="ตัวอย่างรูป" className="w-full h-full object-cover" />
              </button>
              <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300 flex-1 truncate">
                แนบรูปภาพประกอบแล้ว (แตะรูปเพื่อขยาย)
              </span>
              <button
                type="button"
                onClick={() => setNoteImagePreview(null)}
                className="w-7 h-7 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 hover:text-rose-500 flex items-center justify-center shrink-0"
                aria-label="ลบรูปที่แนบ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmitNote} className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={IMAGE_FILE_ACCEPT}
              onChange={handleNoteImageChange}
              disabled={isProcessingImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessingImage}
              className="w-10 h-10 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:border-amber-400 flex items-center justify-center shrink-0 active:scale-95 transition-all disabled:opacity-60"
              title="อัปโหลดรูปประกอบโน้ต (JPG, PNG, HEIC)"
              aria-label="อัปโหลดรูปประกอบโน้ต"
            >
              {isProcessingImage ? (
                <Loader2 className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-spin" />
              ) : (
                <ImageIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              )}
            </button>

            <div className="relative flex-1">
              <input
                type="text"
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder={`เขียนโน้ตในชื่อ ${currentUser}...`}
                className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-full px-4 py-2.5 text-xs text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            
            <button
              type="submit"
              disabled={isProcessingImage || isSaving || (!newNoteText.trim() && !noteImagePreview)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-all active:scale-95 disabled:opacity-40 shrink-0 ${
                isJob ? 'bg-sky-600 hover:bg-sky-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
              aria-label="ส่งโน้ต"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-0.5" />}
            </button>
          </form>
        </div>

      </div>
    </div>
  );

  return createPortal(content, document.body);
}
