import { useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom"
import { useLocation } from "react-router-dom"
import Layout from "../components/Layout"
import Card from "../components/Card"
import Button from "../components/Button"

function MenuPage({ cart, setCart })  {
  const handleManualTableSubmit = () => {
  if (!manualTable.trim()) return

  setTableNumber(manualTable)
  localStorage.setItem("tableNumber", manualTable)
  setManualTable("")
}

  const location = useLocation()
const [tableNumber, setTableNumber] = useState(null)
const [manualTable, setManualTable] = useState("")

useEffect(() => {
  const params = new URLSearchParams(location.search)
  const table = params.get("table")

  if (table) {
    setTableNumber(table)
    localStorage.setItem("tableNumber", table)
  } else {
    const savedTable = localStorage.getItem("tableNumber")
    if (savedTable) {
      setTableNumber(savedTable)
    }
  }
}, [location.search])

const navigate = useNavigate()

const mockCategories = [
  {
    id: 1,
    name: "Drinks",
    items: [
      { id: 1, name: "Fanta", price: 2000 },
      { id: 2, name: "Water", price: 1000 },
      { id: 3, name: "Juice", price: 3000 },
    ]
  },
  {
    id: 2,
    name: "Main Dishes",
    items: [
      { id: 4, name: "Grilled Chicken", price: 12000 },
      { id: 5, name: "Beef Steak", price: 15000 },
    ]
  }
]

const addToCart = (item) => {
  setCart((prevCart) => {
    const existingItem = prevCart.find(i => i.id === item.id)

    if (existingItem) {
      return prevCart.map(i =>
        i.id === item.id
          ? { ...i, quantity: i.quantity + 1 }
          : i
      )
      const totalItems = cart.reduce(
  (sum, item) => sum + item.quantity,
  0
)

const totalPrice = cart.reduce(
  (sum, item) => sum + item.price * item.quantity,
  0
)
    }
    

    return [...prevCart, { ...item, quantity: 1 }]
  })
}
    const totalPrice = cart.reduce(
  (sum, item) => sum + item.price * item.quantity,
  0
)
    const totalItems = cart.reduce(
  (sum, item) => sum + item.quantity,
  0
)

return (
  <div className="p-4">
    {!tableNumber && (
  <div className="mb-6 p-4 border rounded bg-gray-50">
    <p className="mb-2 font-semibold">
      Enter your table number
    </p>

    <div className="flex gap-2">
      <input
        type="number"
        value={manualTable}
        onChange={(e) => setManualTable(e.target.value)}
        className="border px-3 py-2 rounded w-full"
        placeholder="Table number"
      />

      <button
        onClick={handleManualTableSubmit}
        className="bg-blue-600 text-white px-4 rounded"
      >
        Confirm
      </button>
    </div>
  </div>
)}
    <h1 className="text-2xl font-bold">HEISS Menu</h1>

{tableNumber && (
  <p className="mb-4 text-green-600 font-semibold">
    Ordering from Table {tableNumber}
  </p>
)}
<button
  onClick={() => {
    localStorage.removeItem("tableNumber")
    setTableNumber(null)
  }}
  className="ml-4 text-sm text-red-600 underline"
>
  Change Table
</button>

    <div className="mt-6 space-y-6">
      {mockCategories.map(category => (
        <div key={category.id}>
          <h2 className="text-xl font-semibold mb-2">
            {category.name}
          </h2>

          <div className="space-y-3">
            {category.items.map(item => (
              <div
                key={item.id}
                className="flex justify-between items-center border p-3 rounded-lg bg-white shadow-sm"
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-gray-600">{item.price} BIF</p>
                </div>

                <button
                  onClick={() => addToCart(item)}
                  className="bg-red-600 text-white px-3 py-1 rounded-md"
                >
                  Add
                </button>
                
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
    <div className="mt-4">
      <p className="font-semibold">
        Cart Items: {cart.reduce((sum, item) => sum + item.quantity, 0)}
      </p>
    </div>
    <div className="mt-4 border-t pt-4">
  <h2 className="text-lg font-semibold">Cart</h2>

  {cart.length === 0 ? (
    <p className="text-gray-500">Cart is empty</p>
  ) : (
    <>
      {cart.map(item => (
        <div key={item.id} className="flex justify-between">
          <span>
            {item.quantity} {item.name} =
          </span>
          <span>{item.price * item.quantity} BIF</span>
        </div>
      ))}

      <div className="mt-2 font-bold flex justify-between">
        <span>Total Is : </span>
        <span>{totalPrice} BIF</span>
      </div>
      <button
  onClick={() => navigate("/cart")}
  className="mt-6 bg-green-600 text-white px-4 py-2 rounded"
>
  Proceed to Order
</button>

    </>
  )}
</div>
  </div>
)

}

export default MenuPage
