function Card({ children }) {
  return (
    <div
      style={{
        background: "var(--card)",
        padding: "16px",
        borderRadius: "var(--radius)",
        boxShadow: "var(--shadow)",
        marginBottom: "16px"
      }}
    >
      {children}
    </div>
  )
}

export default Card