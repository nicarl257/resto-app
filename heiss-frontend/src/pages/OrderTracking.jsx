import { useEffect, useState } from "react"
import { io } from "socket.io-client"
import { useParams } from "react-router-dom"
  
const socket = io("http://localhost:5000")

export default function OrderTracking() {

  const [order, setOrder] = useState(null)

  const { id } = useParams()

  useEffect(() => {

    fetch(`http://localhost:5000/api/orders/${id}`)
      .then(res => res.json())
      .then(data => setOrder(data))

    // ⭐ LISTEN FOR UPDATE
    socket.on("order-updated", updatedOrder => {
      if (updatedOrder._id === id) {
        setOrder(updatedOrder)
      }
    })

    return () => socket.off("order-updated")

  }, [id])

  if (!order) return <h2>Loading...</h2>

  return (
    <div>
      <h1>Table {order.tableNumber}</h1>
      <h2>Status: {order.status}</h2>
    </div>
  )
}
