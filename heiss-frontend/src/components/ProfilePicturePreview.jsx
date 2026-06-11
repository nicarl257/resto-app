import { useEffect, useState } from "react"
import { FaTimes } from "react-icons/fa"

function ProfilePicturePreview({ imageUrl, alt, isOpen, onClose, onChange, onDelete, deleting = false }) {
  const [showMore, setShowMore] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setShowMore(false)
      return
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose()
    }

    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || !imageUrl) return null

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Profile picture preview"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "rgba(0,0,0,0.58)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)"
      }}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onClose()
        }}
        aria-label="Close profile picture preview"
        style={{
          position: "absolute",
          top: "18px",
          right: "18px",
          width: "42px",
          height: "42px",
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,0.18)",
          background: "rgba(15,15,15,0.72)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 8px 24px rgba(0,0,0,0.35)"
        }}
      >
        <FaTimes style={{ fontSize: "15px" }} />
      </button>

      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          position: "absolute",
          right: "18px",
          bottom: "22px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "10px"
        }}
      >
        {showMore && (
          <div style={{
            minWidth: "160px",
            overflow: "hidden",
            borderRadius: "16px",
            background: "rgba(15,15,15,0.86)",
            border: "1px solid rgba(255,255,255,0.14)",
            boxShadow: "0 18px 44px rgba(0,0,0,0.42)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)"
          }}>
            <button
              type="button"
              onClick={() => {
                setShowMore(false)
                onChange?.()
              }}
              style={{
                width: "100%",
                padding: "13px 16px",
                background: "transparent",
                color: "white",
                fontSize: "14px",
                fontWeight: 700,
                textAlign: "left",
                borderRadius: 0,
                borderBottom: "1px solid rgba(255,255,255,0.08)"
              }}
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => {
                setShowMore(false)
                onDelete?.()
              }}
              disabled={deleting}
              style={{
                width: "100%",
                padding: "13px 16px",
                background: "transparent",
                color: "#ff6b6b",
                fontSize: "14px",
                fontWeight: 800,
                textAlign: "left",
                borderRadius: 0,
                opacity: deleting ? 0.55 : 1
              }}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowMore(current => !current)}
          aria-expanded={showMore}
          style={{
            minWidth: "92px",
            height: "42px",
            padding: "0 18px",
            borderRadius: "999px",
            background: "rgba(255,255,255,0.92)",
            color: "#111827",
            fontSize: "14px",
            fontWeight: 900,
            border: "1px solid rgba(255,255,255,0.36)",
            boxShadow: "0 10px 28px rgba(0,0,0,0.34)"
          }}
        >
          More
        </button>
      </div>

      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "min(78vw, 380px)",
          aspectRatio: "1",
          borderRadius: "50%",
          overflow: "hidden",
          border: "4px solid rgba(255,255,255,0.72)",
          background: "#111",
          boxShadow: "0 28px 80px rgba(0,0,0,0.55)",
          animation: "profile-preview-pop 160ms ease-out"
        }}
      >
        <img
          src={imageUrl}
          alt={alt}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block"
          }}
        />
      </div>

      <style>
        {`
          @keyframes profile-preview-pop {
            from {
              opacity: 0;
              transform: scale(0.88);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}
      </style>
    </div>
  )
}

export default ProfilePicturePreview
