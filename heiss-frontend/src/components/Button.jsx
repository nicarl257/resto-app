function Button({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        padding: "14px",
        background: "var(--primary)",
        color: "white",
        fontWeight: "bold",
        marginTop: "10px"
      }}
    >
      {children}
    </button>
  )
}

export default Button