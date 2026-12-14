import { useRef, useState } from 'react'
import { Play, X } from 'lucide-react'

/** A button that opens a film. Nothing downloads until it is pressed. */
export default function Film({ src, captions, title, tall, className = 'btn btn-quiet', children }) {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className={`${className} film-open`} onClick={() => { setOpen(true); dialog.current.showModal() }}>
        <Play size={18} fill="currentColor" aria-hidden="true" />{children}
      </button>
      <dialog
        ref={dialog}
        className={`film ${tall ? 'is-tall' : ''}`}
        aria-label={title}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        {open && (
          <video src={src} controls autoPlay playsInline>
            {captions && <track kind="captions" src={captions} srcLang="en" label="English" />}
          </video>
        )}
        <button type="button" className="film-close" aria-label="Close" onClick={() => dialog.current.close()}><X /></button>
      </dialog>
    </>
  )
}
