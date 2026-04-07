function Layout({ children }) {
  return (
    <div style={{
      maxWidth: "500px",
      margin: "auto",
      padding: "16px"
    }}>
      {children}
    </div>
  )
}

export default Layout