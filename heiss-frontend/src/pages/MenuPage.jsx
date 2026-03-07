import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function MenuPage({ cart, setCart }) {
  const [tableNumber, setTableNumber] = useState(null);
  const [manualTable, setManualTable] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Drinks");
  const navigate = useNavigate();
  const location = useLocation();

  const mockCategories = [
    {
      id: 1,
      name: "Drinks",
      items: [
        { id: 1, name: "Fanta", price: 2000, image: "/images/fanta.jpg" },
        { id: 2, name: "Water", price: 1000, image: "/images/water.jpg" },
        { id: 3, name: "Juice", price: 3000, image: "/images/juice.jpg" },
      ],
    },
    {
      id: 2,
      name: "Main Dishes",
      items: [
        { id: 4, name: "Grilled Chicken", price: 12000, image: "/images/chicken.jpg" },
        { id: 5, name: "Beef Steak", price: 15000, image: "/images/beef.jpg" },
      ],
    },
    {
      id: 3,
      name: "Snacks",
      items: [
        { id: 6, name: "Fries", price: 5000, image: "/images/fries.jpg" },
        { id: 7, name: "Chicken Wings", price: 7000, image: "/images/wings.jpg" },
      ],
    },
    {
      id: 4,
      name: "Desserts",
      items: [
        { id: 8, name: "Ice Cream", price: 4000, image: "/images/ice_cream.jpg" },
        { id: 9, name: "Cake", price: 6000, image: "/images/cake.jpg" },
      ],
    },
  ];

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const table = params.get("table") || localStorage.getItem("tableNumber");
    if (table) {
      setTableNumber(table);
      localStorage.setItem("tableNumber", table);
    }
  }, [location.search]);

  const handleManualTableSubmit = () => {
    if (!manualTable.trim()) return;
    setTableNumber(manualTable);
    localStorage.setItem("tableNumber", manualTable);
    setManualTable("");
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);

  const currentItems =
    mockCategories.find((c) => c.name === selectedCategory)?.items || [];

  return (
    <div className="flex h-[calc(100vh-90px)] w-full">
      {/* Sidebar */}
      <div className="w-1/4 bg-purple-600 text-white overflow-y-auto flex-shrink-0">
        {mockCategories.map((cat) => (
          <div
            key={cat.id}
            onClick={() => setSelectedCategory(cat.name)}
            className={`px-4 py-4 h-14 flex items-center cursor-pointer transition-colors duration-200 ${
              selectedCategory === cat.name ? "bg-purple-500" : "hover:bg-purple-500"
            }`}
          >
            {cat.name}
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="w-3/4 overflow-y-auto p-6 pb-[100px] flex-1 space-y-6">
        <h1 className="text-2xl font-bold text-center">HEISS Menu</h1>

        {/* Table Number */}
        {tableNumber ? (
          <div className="text-center">
            <p className="mb-4 text-green-600 font-semibold">
              Ordering from Table {tableNumber}
            </p>
            <button
              onClick={() => {
                localStorage.removeItem("tableNumber");
                setTableNumber(null);
              }}
              className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-md transition-colors duration-200"
            >
              Change Table
            </button>
          </div>
        ) : (
          <div className="mb-6 p-4 border rounded bg-gray-50 text-center">
            <p className="mb-2 font-semibold">Enter your table number</p>
            <div className="flex gap-2 justify-center">
              <input
                type="number"
                value={manualTable}
                onChange={(e) => setManualTable(e.target.value)}
                className="border px-3 py-2 rounded w-1/2 sm:w-1/3"
                placeholder="Table number"
              />
              <button
                onClick={handleManualTableSubmit}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors duration-200"
              >
                Confirm
              </button>
            </div>
          </div>
        )}

        {/* Menu Items as Strict 4:3 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {currentItems.map((item) => (
            <div
              key={item.id}
              className="relative w-full aspect-[4/3] border rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow duration-200"
            >
              {/* Image */}
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />

              {/* Bottom Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-black/30 backdrop-blur-sm p-3 flex flex-col items-center">
                <p className="font-medium text-center text-white text-sm sm:text-base lg:text-lg">
                  {item.name}
                </p>
                <p className="text-white text-sm sm:text-base lg:text-lg">{item.price} BIF</p>
                <button
                  onClick={() => addToCart(item)}
                  className="bg-red-600 hover:bg-red-700 text-white w-3/4 sm:w-2/3 lg:w-1/2 py-2 rounded-full transition-all duration-200 text-sm sm:text-base lg:text-lg mt-2"
                >
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart Summary */}
        <div className="mt-6 text-center space-y-2">
          <p className="font-semibold">Cart Items: {totalItems}</p>
          <div className="border-t pt-4 space-y-2">
            <h2 className="text-lg font-semibold text-center mb-2">Cart</h2>
            {cart.length === 0 ? (
              <p className="text-gray-500 text-center">Cart is empty</p>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between px-4">
                    <span>
                      {item.quantity} {item.name} =
                    </span>
                    <span>{item.price * item.quantity} BIF</span>
                  </div>
                ))}

                <div className="mt-2 font-bold flex justify-between px-4">
                  <span>Total Is :</span>
                  <span>{totalPrice} BIF</span>
                </div>

                <div className="flex justify-center mt-4">
                  <button
                    onClick={() => navigate("/cart")}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors duration-200"
                  >
                    Proceed to Order
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuPage;