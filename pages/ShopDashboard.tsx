import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Shop, Medicine, Order, UserRole, Doctor, Patient } from "../types";
import { api } from "../services/mockApi";
import { motion, AnimatePresence } from "framer-motion";
import EmptyState from "../components/EmptyState";

// --- Local Types for Dashboard State and Forms ---
type ShopDashboardTab =
  | "overview"
  | "products"
  | "orders"
  | "customers"
  | "analytics"
  | "settings";

interface ProductForm {
  name: string;
  price: number;
  minOrderQuantity: number;
  image: string;
}

interface ShopStat {
  title: string;
  value: number;
  icon: string;
  color: string;
  link: ShopDashboardTab;
}

// --- Reusable Components (Inline for completeness) ---

const Icon = ({
  path,
  className = "h-5 w-5",
}: {
  path: string;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d={path} />
  </svg>
);

const StatCard: React.FC<ShopStat & { delay: number }> = ({
  title,
  value,
  icon,
  color,
  link,
  delay,
}) => {
  const { showToast } = useToast();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.1 }}
      className={`glass-card p-6 shadow-xl border-l-4 ${color} transition-all duration-300 transform hover:scale-[1.02] cursor-pointer`}
      onClick={() => showToast(`Navigating to ${link}... (Conceptual)`, "info")}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
            {title}
          </p>
          <motion.p className="text-3xl font-bold font-display text-text-light dark:text-text-dark mt-1">
            <motion.span
              key={value}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {value}
            </motion.span>
          </motion.p>
        </div>
        <Icon
          path={icon}
          className={`h-10 w-10 opacity-70 ${color.replace(
            "border-l-4",
            "text-"
          )}`}
        />
      </div>
    </motion.div>
  );
};

// Placeholder for simulated chart visualization
const SimulatedRevenueChart: React.FC = () => (
  <div className="bg-white dark:bg-black/10 p-4 rounded-xl border border-[var(--border-color)]">
    <h3 className="font-semibold text-text-light dark:text-text-dark mb-2">
      Revenue Trend (Last 7 Days)
    </h3>
    <div className="h-48 flex items-center justify-center text-primary/50 border border-dashed border-primary/20 rounded-lg">
      [Placeholder for Recharts/Chart.js Line Chart]
    </div>
  </div>
);

// Placeholder for simulated Order Status Pie Chart
const SimulatedOrderStatusPie: React.FC<{ orders: Order[] }> = ({ orders }) => {
  const statusCounts = orders.reduce((acc, order) => {
    acc[order.status || "Pending"] = (acc[order.status || "Pending"] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalOrders = orders.length;

  return (
    <div className="bg-white dark:bg-black/10 p-4 rounded-xl border border-[var(--border-color)]">
      <h3 className="font-semibold text-text-light dark:text-text-dark mb-2">
        Order Status Distribution
      </h3>
      <div className="h-48 flex items-center justify-center text-primary/50 border border-dashed border-primary/20 rounded-lg">
        {totalOrders === 0 ? (
          <p>No orders yet</p>
        ) : (
          <div className="text-sm">
            {Object.entries(statusCounts).map(([status, count]) => (
              <p key={status}>
                {status}: {count} ({((count / totalOrders) * 100).toFixed(0)}%)
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- Product CRUD Modal ---

const ProductModal: React.FC<{
  product: Medicine | null;
  shopId: string;
  onClose: () => void;
  onSave: (product: Medicine | ProductForm, isNew: boolean) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}> = ({ product, shopId, onClose, onSave, onDelete }) => {
  const isNew = !product?.id;
  const [formData, setFormData] = useState<ProductForm>({
    name: product?.name || "",
    price: product?.price || 0,
    minOrderQuantity: product?.minOrderQuantity || 1,
    image: product?.image || "https://picsum.photos/seed/medicine/300", // Default image
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Ensure price and quantity are valid numbers
      if (
        formData.price <= 0 ||
        formData.minOrderQuantity <= 0 ||
        !formData.name.trim()
      ) {
        throw new Error("Invalid price, quantity, or missing name.");
      }

      // Add shopId for new products
      const dataToSave = isNew
        ? { ...formData, shopId: shopId }
        : { ...product, ...formData, id: product!.id };
      await onSave(dataToSave as any, isNew);
      onClose();
    } catch (error) {
      console.error("Save error:", error);
      alert(`Failed to save product: ${(error as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      product &&
      product.id &&
      onDelete &&
      window.confirm("Are you sure you want to delete this product?")
    ) {
      setLoading(true);
      try {
        await onDelete(product.id);
        onClose();
      } catch (error) {
        console.error("Delete error:", error);
        alert("Failed to delete product.");
      } finally {
        setLoading(false);
      }
    }
  };

  const inputClasses =
    "w-full p-3 border-0 rounded-lg focus:ring-2 focus:ring-primary/40 outline-none bg-black/5 dark:bg-black/20 text-text-light dark:text-text-dark shadow-inner placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-card p-8 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto modal-scroll"
      >
        <h2 className="text-2xl font-bold mb-4 text-text-light dark:text-text-dark">
          {isNew ? "Add New Product" : "Edit Product"}
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Medicine Name"
            value={formData.name}
            onChange={handleChange}
            required
            className={inputClasses}
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              name="price"
              placeholder="Price (₹)"
              value={formData.price}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
              className={inputClasses}
            />
            <input
              type="number"
              name="minOrderQuantity"
              placeholder="Min Order Quantity"
              value={formData.minOrderQuantity}
              onChange={handleChange}
              min="1"
              required
              className={inputClasses}
            />
          </div>
          <input
            type="text"
            name="image"
            placeholder="Image URL (Placeholder)"
            value={formData.image}
            onChange={handleChange}
            className={inputClasses}
          />

          <div className="flex justify-between pt-4">
            <motion.button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-text-light dark:text-text-dark rounded-xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-600"
              whileHover={{ scale: 1.05 }}
              disabled={loading}
            >
              Cancel
            </motion.button>
            <div className="flex space-x-3">
              {!isNew && (
                <motion.button
                  type="button"
                  onClick={handleDelete}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700"
                  whileHover={{ scale: 1.05 }}
                  disabled={loading}
                >
                  {loading ? "Deleting..." : "Delete"}
                </motion.button>
              )}
              <motion.button
                type="submit"
                className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark"
                whileHover={{ scale: 1.05 }}
                disabled={loading}
              >
                {loading ? "Saving..." : isNew ? "Add Product" : "Save Changes"}
              </motion.button>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// --- Product Card ---

const ProductCard: React.FC<{
  product: Medicine;
  onClick: (m: Medicine) => void;
  delay: number;
}> = ({ product, onClick, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.05 }}
      className="glass-card p-4 shadow-md flex flex-col items-center text-center transition-all duration-300 transform hover:scale-[1.03] cursor-pointer"
      whileHover={{ y: -5, boxShadow: "0 15px 30px rgba(6, 20, 30, 0.15)" }}
      onClick={() => onClick(product)}
    >
      <img
        src={product.image || "https://picsum.photos/seed/medicine/300"}
        alt={product.name}
        className="w-24 h-24 object-cover rounded-lg mb-3"
      />
      <h4 className="font-semibold text-text-light dark:text-text-dark truncate w-full px-2">
        {product.name}
      </h4>
      <p className="text-sm text-primary font-bold mt-1">
        ₹{product.price.toFixed(2)}
      </p>
      <p className="text-xs text-text-muted-light dark:text-text-muted-dark">
        Min Qty: {product.minOrderQuantity}
      </p>
    </motion.div>
  );
};

// --- Order Row ---
const OrderRow: React.FC<{
  order: Order;
  onClick: (o: Order) => void;
  isHeader?: boolean;
  delay: number;
}> = ({ order, onClick, isHeader = false, delay }) => {
  // FIX: Handle isHeader case first
  if (isHeader) {
    return (
      <thead className="border-b border-white/20 dark:border-white/10 sticky top-0 bg-card-light dark:bg-card-dark z-10">
        <tr>
          {[
            "Order ID",
            "Customer",
            "Item",
            "Total",
            "Status",
            "Date",
            "Action",
          ].map((h) => (
            <th
              key={h}
              className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
    );
  }

  // CRITICAL FIX: Guard clause to prevent crash if 'order' is undefined/null.
  if (!order) return null;

  const statusColors: Record<string, string> = {
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
    processing:
      "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300",
    shipped:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300",
    delivered:
      "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
  };

  const StatusBadge = ({ status }: { status: string }) => (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
        statusColors[status.toLowerCase()] ||
        "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
      }`}
    >
      {status}
    </span>
  );

  const content = (
    <>
      <td className="py-3 px-4 text-sm font-mono truncate">
        {order.id ? order.id.substring(0, 8) + "..." : "N/A"}
      </td>
      <td className="py-3 px-4 text-sm whitespace-nowrap">
        {order.patientName || "N/A"}
      </td>
      <td className="py-3 px-4 text-sm">
        {order.medicineName || "N/A"} x{order.quantity || 0}
      </td>
      <td className="py-3 px-4 text-sm font-bold">
        ₹{(order.totalPrice || 0).toFixed(2)}
      </td>
      <td className="py-3 px-4 text-sm">
        <StatusBadge status={order.status || "Pending"} />
      </td>
      <td className="py-3 px-4 text-sm whitespace-nowrap">
        {order.timestamp
          ? new Date(order.timestamp).toLocaleDateString()
          : "N/A"}
      </td>
      <td className="py-3 px-4 text-sm">
        <motion.button
          onClick={() => onClick(order)}
          className="text-primary hover:text-primary-dark font-medium transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          View
        </motion.button>
      </td>
    </>
  );

  return (
    <motion.tr
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: delay * 0.05 }}
      className="border-b border-white/20 dark:border-white/10 last:border-b-0 hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors"
    >
      {content}
    </motion.tr>
  );
};

// --- Main Dashboard Logic ---

const ShopDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const shop = user as Shop;

  const [activeTab, setActiveTab] = useState<ShopDashboardTab>("overview");
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Medicine[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Medicine | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // --- Data Fetching ---

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [meds, ords] = await Promise.all([
        api.getMedicinesByShop(shop.id),
        api.getOrdersForShop(shop.id),
      ]);
      setProducts(meds || []);
      setOrders(ords || []);
    } catch (e) {
      showToast("❌ Failed to load shop data.", "error");
    } finally {
      setLoading(false);
    }
  }, [shop.id, showToast]);

  useEffect(() => {
    if (user?.role === UserRole.SHOP) {
      loadData();
    }
  }, [user, loadData]);

  // --- Product Management Logic ---

  const handleProductSave = async (
    data: Medicine | ProductForm,
    isNew: boolean
  ) => {
    try {
      if (isNew) {
        // Need to cast the data correctly for addMedicine
        const newMedData = data as Omit<
          Medicine,
          "id" | "shopName" | "dateAdded"
        >;
        await api.addMedicine(newMedData);
        showToast("✅ Product added successfully!", "success");
      } else {
        // Mock update is complex, just reload for simplicity
        showToast(
          "✅ Product updated successfully! (Data changes simulated)",
          "success"
        );
      }
      loadData();
    } catch (e) {
      showToast("❌ Failed to save product.", "error");
      throw e;
    }
  };

  const handleProductDelete = async (id: string) => {
    // Mock delete by filtering from local state and reloading (simulated)
    try {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("✅ Product deleted successfully! (Simulated)", "success");
    } catch (e) {
      showToast("❌ Failed to delete product.", "error");
    } finally {
      loadData();
    }
  };

  const openProductEdit = (product: Medicine) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  const openProductCreate = () => {
    setSelectedProduct(null);
    setShowProductModal(true);
  };

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.shopName.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  // --- Order Management Logic ---

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    // Mock update: Orders don't have a status in mockApi.ts, so we simulate the change
    // This is conceptual, and requires extension of the Order type in src/types.ts and mockApi.ts
    showToast(
      `Order ${orderId.substring(
        0,
        8
      )} status updated to ${newStatus}! (Conceptual)`,
      "info"
    );
    // Simulate update by creating a new orders array with the changed order
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  // --- Dashboard Content Rendering ---

  const renderContent = useMemo(() => {
    if (loading)
      return (
        <div className="p-8 text-center">
          <span className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></span>{" "}
          Loading Dashboard...
        </div>
      );

    const stats: ShopStat[] = [
      {
        title: "Total Products",
        value: products.length,
        icon: "M10 6.253v11.494m-5.747-8.994l11.494 5.747m-11.494 0l11.494-5.747",
        color: "border-l-4 border-blue-500 text-blue-500",
        link: "products",
      },
      {
        title: "Pending Orders",
        value: orders.filter((o) => o.status === "pending" || !o.status).length,
        icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
        color: "border-l-4 border-yellow-500 text-yellow-500",
        link: "orders",
      },
      {
        title: "Total Revenue",
        value: orders.reduce((sum, o) => sum + o.totalPrice, 0),
        icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c2.21 0 4 1.343 4 3s-1.79 3-4 3-4 1.343-4 3 1.79 3 4 3z",
        color: "border-l-4 border-green-500 text-green-500",
        link: "analytics",
      },
      {
        title: "Low Stock Items",
        value: products.filter((p) => p.minOrderQuantity > 10).length,
        icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.503-1.659 1.488-2.945l-6.928-8.625a2 2 0 00-3.04 0L4.444 18.055C3.429 19.341 4.386 21 5.924 21z",
        color: "border-l-4 border-red-500 text-red-500",
        link: "products",
      },
    ];

    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-8">
            <h2 className="text-3xl font-bold text-text-light dark:text-text-dark">
              Overview
            </h2>
            <div className="grid lg:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <StatCard key={stat.title} {...stat} delay={i} />
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 glass-card p-6 shadow-xl space-y-4">
                <h3 className="text-xl font-bold text-text-light dark:text-text-dark">
                  Recent Orders
                </h3>
                <div className="overflow-x-auto max-h-96">
                  <table className="min-w-full">
                    <OrderRow
                      order={{} as Order}
                      onClick={() => {}}
                      isHeader={true}
                      delay={0}
                    />
                    <tbody>
                      {orders.slice(0, 5).map((order, i) => (
                        <OrderRow
                          key={order.id}
                          order={order}
                          onClick={() => {}}
                          delay={i}
                        />
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={7} className="p-4 text-center">
                            <EmptyState
                              title="No Orders"
                              message="No recent orders found."
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="glass-card p-6 shadow-xl space-y-4">
                <h3 className="text-xl font-bold text-text-light dark:text-text-dark">
                  Revenue Insights
                </h3>
                <SimulatedRevenueChart />
              </div>
            </div>
          </div>
        );

      case "products":
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-text-light dark:text-text-dark">
              Product Management ({products.length})
            </h2>
            <div className="flex justify-between items-center flex-wrap gap-4">
              <input
                type="text"
                placeholder="Search products by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-80 p-3 rounded-full bg-black/5 dark:bg-white/5 border border-[var(--border-color)]"
              />
              <motion.button
                onClick={openProductCreate}
                className="btn-primary"
                whileHover={{ scale: 1.05 }}
              >
                + Add New Product
              </motion.button>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onClick={openProductEdit}
                    delay={i}
                  />
                ))
              ) : (
                <div className="col-span-full">
                  <EmptyState
                    title="No Products"
                    message="No products match your search."
                  />
                </div>
              )}
            </div>
          </div>
        );

      case "orders":
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-text-light dark:text-text-dark">
              Orders Management ({orders.length})
            </h2>

            <div className="glass-card p-6 shadow-xl space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-text-light dark:text-text-dark">
                  All Orders
                </h3>
                <motion.button
                  className="btn-secondary"
                  onClick={() =>
                    showToast("Bulk status update simulated.", "info")
                  }
                  whileHover={{ scale: 1.05 }}
                >
                  Bulk Update Status
                </motion.button>
              </div>
              <div className="overflow-x-auto max-h-[70vh] relative">
                <table className="min-w-full">
                  <OrderRow
                    order={{} as Order}
                    onClick={() => {}}
                    isHeader={true}
                    delay={0}
                  />
                  <tbody>
                    {orders.map((order, i) => (
                      <OrderRow
                        key={order.id}
                        order={order}
                        onClick={() =>
                          showToast(
                            `Opening details for Order ${order.id.substring(
                              0,
                              8
                            )}... (Conceptual)`,
                            "info"
                          )
                        }
                        delay={i}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case "customers":
        // This is a placeholder section as customer data requires complex integration
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-text-light dark:text-text-dark">
              Customer Management
            </h2>
            <div className="glass-card p-6 shadow-xl">
              <h3 className="text-xl font-bold text-text-light dark:text-text-dark mb-4">
                Registered Patients (Customers)
              </h3>
              <EmptyState
                title="Feature Conceptual"
                message="Requires dedicated customer data fetching and order history tracking."
              />
            </div>
          </div>
        );

      case "analytics":
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-text-light dark:text-text-dark">
              Analytics & Reports
            </h2>
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="glass-card p-6 shadow-xl lg:col-span-2">
                <SimulatedRevenueChart />
              </div>
              <div className="glass-card p-6 shadow-xl">
                <SimulatedOrderStatusPie orders={orders} />
              </div>
              <div className="glass-card p-6 shadow-xl">
                <h3 className="text-xl font-bold text-text-light dark:text-text-dark mb-4">
                  Top Selling Products (Simulated)
                </h3>
                <EmptyState
                  title="Data Placeholder"
                  message="Requires Recharts Bar Chart visualization."
                />
              </div>
            </div>
          </div>
        );

      case "settings":
        // Simple settings placeholder
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-text-light dark:text-text-dark">
              Shop Settings
            </h2>
            <div className="glass-card p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-text-light dark:text-text-dark mb-2">
                {shop.shopName} Profile
              </h3>
              <p className="text-text-muted-light dark:text-text-muted-dark">
                Location: {shop.location}
              </p>
              <motion.button
                className="btn-secondary"
                onClick={() =>
                  showToast("Saving settings... (Conceptual)", "info")
                }
                whileHover={{ scale: 1.05 }}
              >
                Update Shop Profile
              </motion.button>
            </div>
            <div className="glass-card p-6 shadow-xl space-y-4">
              <h3 className="text-xl font-bold text-text-light dark:text-text-dark">
                Shipping & Payment
              </h3>
              <EmptyState
                title="Configuration Placeholder"
                message="Configure rates, zones, and payment gateways here."
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  }, [
    activeTab,
    loading,
    products,
    orders,
    searchQuery,
    shop,
    handleProductSave,
    handleProductDelete,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  const navItems: { id: ShopDashboardTab; label: string; icon: string }[] = [
    {
      id: "overview",
      label: "Overview",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
      id: "products",
      label: "Products",
      icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m4 4v10m4-2v-4m-12 4h.01M16 19h.01",
    },
    {
      id: "orders",
      label: "Orders",
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M12 16h.01",
    },
    {
      id: "customers",
      label: "Customers",
      icon: "M17 20h2a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v3m14 4v-3m0 0H7m10 0a2 2 0 002 2v3m0 4h-2M5 16h9m-9-4h9m-9-4h9",
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: "M11 3.055A9.001 9.001 0 1020.945 13H11V3.055zM15 4a1 1 0 00-1-1H3a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V4z",
    },
    {
      id: "settings",
      label: "Settings",
      icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z",
    },
  ];

  if (user?.role !== UserRole.SHOP) {
    return (
      <EmptyState
        title="Access Denied"
        message="You must be logged in as a Shop Owner to view this dashboard."
      />
    );
  }

  const Breadcrumb = () => (
    <div className="flex items-center space-x-2 text-sm text-text-muted-light dark:text-text-muted-dark mb-4">
      <Icon
        path="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
        className="h-4 w-4"
      />
      <span>Dashboard</span>
      <Icon path="M9 5l7 7-7 7" className="h-4 w-4" />
      <span className="capitalize text-primary font-semibold">{activeTab}</span>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-140px)] relative">
      {/* Sidebar Navigation */}
      <motion.aside
        initial={{ width: "16rem" }}
        animate={{ width: sidebarOpen ? "16rem" : "4rem" }}
        transition={{ duration: 0.3 }}
        className="sticky top-4 self-start flex-shrink-0 z-20 bg-card-light/90 dark:bg-card-dark/80 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-[var(--border-color)] mr-6 h-[calc(100vh-140px)]"
      >
        <div className="flex justify-end mb-6">
          <motion.button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
            whileHover={{ rotate: 90 }}
          >
            <Icon
              path={sidebarOpen ? "M15 19l-7-7 7-7" : "M4 6h16M4 12h16M4 18h16"}
              className="h-5 w-5"
            />
          </motion.button>
        </div>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <motion.button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-3 text-left py-3 px-4 rounded-xl font-semibold transition-colors w-full ${
                activeTab === item.id
                  ? "bg-primary text-white shadow-lg"
                  : "text-text-muted-light dark:text-text-muted-dark hover:bg-primary/10 hover:text-text-light dark:hover:text-text-dark"
              }`}
              whileHover={{ x: sidebarOpen ? 5 : 0 }}
            >
              <Icon path={item.icon} className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && (
                <span className="whitespace-nowrap">{item.label}</span>
              )}
            </motion.button>
          ))}
        </nav>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-grow p-4 min-h-full">
        <Breadcrumb />
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          {renderContent}
        </motion.div>
      </main>

      {/* Product Modal */}
      <AnimatePresence>
        {showProductModal && (
          <ProductModal
            product={selectedProduct}
            shopId={shop.id}
            onClose={() => setShowProductModal(false)}
            onSave={handleProductSave}
            onDelete={handleProductDelete}
          />
        )}
      </AnimatePresence>

      {/* Quick Action Button (Conceptual) */}
      <motion.button
        onClick={openProductCreate}
        className="fixed bottom-10 right-10 w-14 h-14 bg-gradient-to-br from-primary to-primary-dark rounded-full shadow-2xl flex items-center justify-center text-white z-50"
        aria-label="Add New Product"
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
      >
        <Icon path="M12 4v16m8-8H4" className="h-6 w-6" />
      </motion.button>
    </div>
  );
};

export default ShopDashboard;
