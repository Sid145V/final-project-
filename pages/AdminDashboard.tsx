import React, { useState, useEffect, useMemo } from "react";
import { api } from "../services/mockApi";
import {
  Patient,
  Doctor,
  Shop,
  ContactMessage,
  Appointment,
  Order,
  Medicine,
  Address,
} from "../types";
import { motion } from "framer-motion";
import AdminDoctorControls from "../components/admin/AdminDoctorControls";
import AdminPatientHistory from "../components/admin/AdminPatientHistory";
import EmptyState from "../components/EmptyState";
import { useToast } from "../context/ToastContext";

type Tab =
  | "home"
  | "patients"
  | "shops"
  | "doctors"
  | "messages"
  | "appointments"
  | "orders"
  | "doctor-controls"
  | "patient-history";

const StatCard: React.FC<{
  title: string;
  value: number;
  icon: string;
  color: string;
}> = ({ title, value, icon, color }) => (
  <div
    className={`glass-card p-6 flex items-center space-x-4 border-l-4 shadow-lg ${color}`}
  >
    <div
      className={`p-3 rounded-full ${color
        .replace("border-", "bg-")
        .replace("-500", "-100")} dark:${color
        .replace("border-", "bg-")
        .replace("-500", "-900/50")}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className={`h-6 w-6 ${color.replace("border-", "text-")}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d={icon}
        />
      </svg>
    </div>
    <div>
      <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
        {title}
      </p>
      <p className="text-3xl font-bold text-text-light dark:text-text-dark">
        {value}
      </p>
    </div>
  </div>
);

const formatAddress = (address?: Address): string => {
  if (!address) return "N/A";
  return `${address.building}, ${address.street}, ${address.city} - ${address.pincode}`;
};

// Fixed AdminAppointments component to prevent infinite re-renders
const AdminAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        const appointmentsData = await api.getAllAppointments();
        setAppointments(appointmentsData || []);
      } catch (error) {
        console.error("Error fetching appointments:", error);
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []); // Empty dependency array to prevent re-renders

  if (loading) {
    return (
      <div className="glass-card p-6 shadow-lg text-center">
        Loading appointments...
      </div>
    );
  }

  return (
    <div className="glass-card p-6 shadow-lg">
      <h2 className="text-2xl font-semibold mb-4 text-text-light dark:text-text-dark">
        All Appointments
      </h2>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b border-white/20 dark:border-white/10">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Patient
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Doctor
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Date
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Time
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Status
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Type
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/20 dark:divide-white/10">
            {appointments.length > 0 ? (
              appointments.map((appointment) => (
                <tr
                  key={appointment.id}
                  className="hover:bg-primary/5 dark:hover:bg-primary/10"
                >
                  <td className="py-3 px-4 text-sm">
                    {appointment.patientName || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    {appointment.doctorName || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    {appointment.date
                      ? new Date(appointment.date).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    {appointment.time || "N/A"}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        appointment.status === "confirmed"
                          ? "bg-green-100 text-green-800"
                          : appointment.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : appointment.status === "cancelled"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {appointment.status || "unknown"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm capitalize">
                    {appointment.type || "N/A"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">
                  No appointments found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const ordersData = await api.getAllOrders();
        console.log("Orders data:", ordersData); // Debug log
        setOrders(ordersData || []);
      } catch (error) {
        console.error("Error fetching orders:", error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="glass-card p-6 shadow-lg text-center">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="glass-card p-6 shadow-lg">
      <h2 className="text-2xl font-semibold mb-4 text-text-light dark:text-text-dark">
        All Orders
      </h2>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b border-white/20 dark:border-white/10">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Order ID
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Patient
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Shop
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Medicine
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Qty
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Price
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Payment
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Status
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/20 dark:divide-white/10">
            {orders.length > 0 ? (
              orders.map((order) => {
                // Debug the order object to see actual structure
                console.log("Order object:", order);

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-primary/5 dark:hover:bg-primary/10"
                  >
                    <td className="py-3 px-4 text-sm font-mono">
                      {order.id || "N/A"}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {order.patientName ||
                        order.patient?.name ||
                        order.user?.name ||
                        "N/A"}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {order.shopName ||
                        order.shop?.name ||
                        order.pharmacy?.name ||
                        "N/A"}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {order.medicineName ||
                        order.medicine?.name ||
                        order.product?.name ||
                        "N/A"}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {order.quantity || order.qty || 0}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      ₹
                      {(
                        order.totalPrice ||
                        order.price ||
                        order.amount ||
                        0
                      ).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-sm capitalize">
                      {(
                        order.paymentMethod ||
                        order.payment?.method ||
                        ""
                      ).replace(/_/g, " ")}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          (order.status || "").toLowerCase() === "delivered"
                            ? "bg-green-100 text-green-800"
                            : (order.status || "").toLowerCase() === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : (order.status || "").toLowerCase() === "cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {order.status || "Unknown"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {order.timestamp
                        ? new Date(order.timestamp).toLocaleDateString()
                        : order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : order.date
                        ? new Date(order.date).toLocaleDateString()
                        : "N/A"}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className="p-4 text-center text-gray-500">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminShops: React.FC<{ shops: Shop[] }> = ({ shops }) => {
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [shopMedicines, setShopMedicines] = useState<Medicine[]>([]);
  const [isLoadingMeds, setIsLoadingMeds] = useState(false);

  const handleShopClick = async (shop: Shop) => {
    if (selectedShop?.id === shop.id) {
      setSelectedShop(null);
      return;
    }
    setIsLoadingMeds(true);
    setSelectedShop(shop);
    try {
      const meds = await api.getMedicinesByShop(shop.id);
      setShopMedicines(meds || []);
    } catch {
      setShopMedicines([]);
    } finally {
      setIsLoadingMeds(false);
    }
  };

  return (
    <div>
      <div className="overflow-x-auto glass-card shadow-lg">
        <table className="min-w-full">
          <thead className="border-b border-white/20 dark:border-white/10">
            <tr>
              {["Shop Name", "Owner", "Email", "Shop Address"].map((h) => (
                <th
                  key={h}
                  className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/20 dark:divide-white/10">
            {shops.length > 0 ? (
              shops.map((shop) => (
                <tr
                  key={shop.id}
                  onClick={() => handleShopClick(shop)}
                  className="cursor-pointer hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors group"
                >
                  <td className="py-3 px-4 text-sm text-text-light dark:text-text-dark whitespace-nowrap relative">
                    <div className="absolute left-0 top-0 h-full w-1 bg-primary transform scale-y-0 group-hover:scale-y-100 transition-transform duration-300 ease-out"></div>
                    {shop.shopName}
                  </td>
                  <td className="py-3 px-4 text-sm text-text-light dark:text-text-dark">
                    {shop.ownerName}
                  </td>
                  <td className="py-3 px-4 text-sm text-text-light dark:text-text-dark">
                    {shop.email}
                  </td>
                  <td className="py-3 px-4 text-sm text-text-light dark:text-text-dark">
                    {formatAddress(shop.address)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="p-6 text-center text-gray-500">
                  No shops available at the moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selectedShop && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 glass-card p-6 shadow-lg"
        >
          <h3 className="text-xl font-semibold mb-3 text-text-light dark:text-text-dark">
            Medicines from {selectedShop.shopName}
          </h3>
          {isLoadingMeds ? (
            <p>Loading medicines...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="border-b border-white/20 dark:border-white/10">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                      Medicine
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                      Price
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                      Min Qty
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                      Added On
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/20 dark:divide-white/10">
                  {shopMedicines.length > 0 ? (
                    shopMedicines.map((m) => (
                      <tr
                        key={m.id}
                        className="hover:bg-primary/5 dark:hover:bg-primary/10"
                      >
                        <td className="py-3 px-4 text-sm">{m.name}</td>
                        <td className="py-3 px-4 text-sm">
                          ₹{(m.price || 0).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {m.minOrderQuantity || 0}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          {m.dateAdded || "N/A"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-gray-500">
                        No medicines found for this shop.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

// --- Backup Function ---
const downloadJson = (data: object, filename: string) => {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// --- Simple PDF Generation ---
const generateSimplePDF = (data: any) => {
  const pdfContent = `
MEDIAI - ADMIN REPORT
Generated on: ${new Date().toLocaleDateString()}

SUMMARY STATISTICS
==================
Total Patients: ${data.patients.length}
Verified Doctors: ${data.doctors.length}
Registered Shops: ${data.shops.length}
Inbox Messages: ${data.messages.length}
Total Appointments: ${data.appointments.length}
Total Orders: ${data.orders.length}

APPOINTMENTS
============
${
  data.appointments
    .map(
      (apt: any) =>
        `• ${apt.patientName || "N/A"} with ${apt.doctorName || "N/A"} on ${
          apt.date ? new Date(apt.date).toLocaleDateString() : "N/A"
        } at ${apt.time || "N/A"} - ${apt.status || "N/A"}`
    )
    .join("\n") || "No appointments"
}

ORDERS
======
${
  data.orders
    .map(
      (order: any) =>
        `• ${order.patientName || order.patient?.name || "N/A"} ordered ${
          order.medicineName || order.medicine?.name || "N/A"
        } from ${order.shopName || order.shop?.name || "N/A"} - Qty: ${
          order.quantity || 0
        }, Price: ₹${(order.totalPrice || order.price || 0).toFixed(2)}`
    )
    .join("\n") || "No orders"
}

PATIENTS
========
${
  data.patients
    .map(
      (patient: any) =>
        `• ${patient.firstName || ""} ${patient.lastName || ""} - ${
          patient.email || "N/A"
        } - ${patient.phone || "N/A"}`
    )
    .join("\n") || "No patients"
}

DOCTORS
=======
${
  data.doctors
    .map(
      (doctor: any) =>
        `• ${doctor.name || "N/A"} - ${doctor.qualification || "N/A"} - ${
          doctor.email || "N/A"
        }`
    )
    .join("\n") || "No doctors"
}

MESSAGES
========
${
  data.messages
    .map(
      (message: any) =>
        `• From: ${message.name || "N/A"} (${message.email || "N/A"}) - ${
          message.message?.substring(0, 100) || "No message"
        }...`
    )
    .join("\n") || "No messages"
}
    `;

  const blob = new Blob([pdfContent], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mediai-report-${new Date().toISOString().split("T")[0]}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// --- Main Dashboard Component ---
const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [data, setData] = useState<{
    patients: Patient[];
    doctors: Doctor[];
    shops: Shop[];
    messages: ContactMessage[];
    appointments: Appointment[];
    orders: Order[];
  }>({
    patients: [],
    doctors: [],
    shops: [],
    messages: [],
    appointments: [],
    orders: [],
  });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [patients, doctors, shops, messages, appointments, orders] =
          await Promise.all([
            api.getPatients().catch(() => []),
            api.getDoctors().catch(() => []),
            api.getShops().catch(() => []),
            api.getContactMessages().catch(() => []),
            api.getAllAppointments().catch(() => []),
            api.getAllOrders().catch(() => []),
          ]);
        setData({
          patients: patients || [],
          doctors: doctors || [],
          shops: shops || [],
          messages: messages || [],
          appointments: appointments || [],
          orders: orders || [],
        });
      } catch (error) {
        console.error("Error fetching admin data:", error);
        showToast("❌ Failed to load data", "error");
        setData({
          patients: [],
          doctors: [],
          shops: [],
          messages: [],
          appointments: [],
          orders: [],
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [showToast]);

  const handleBackup = async () => {
    try {
      const backupData = {
        patients: await api.getPatients().catch(() => []),
        doctors: await api.getDoctors().catch(() => []),
        shops: await api.getShops().catch(() => []),
        medicines: await api.getMedicines().catch(() => []),
        appointments: await api.getAllAppointments().catch(() => []),
        orders: await api.getAllOrders().catch(() => []),
        messages: await api.getContactMessages().catch(() => []),
      };
      downloadJson(
        backupData,
        `mediai-backup-${new Date().toISOString().split("T")[0]}.json`
      );
      showToast("✅ Data exported successfully!", "success");
    } catch (error) {
      console.error("Backup failed:", error);
      showToast("❌ Failed to export data.", "error");
    }
  };

  const handleDownloadReport = async () => {
    try {
      showToast("📊 Generating report...", "info");

      const [patients, doctors, shops, messages, appointments, orders] =
        await Promise.all([
          api.getPatients().catch(() => []),
          api.getDoctors().catch(() => []),
          api.getShops().catch(() => []),
          api.getContactMessages().catch(() => []),
          api.getAllAppointments().catch(() => []),
          api.getAllOrders().catch(() => []),
        ]);

      const reportData = {
        patients: patients || [],
        doctors: doctors || [],
        shops: shops || [],
        messages: messages || [],
        appointments: appointments || [],
        orders: orders || [],
      };

      generateSimplePDF(reportData);
      showToast("✅ Report downloaded successfully!", "success");
    } catch (error) {
      console.error("Report generation failed:", error);
      showToast("❌ Failed to generate report.", "error");
    }
  };

  // Fixed SVG paths - using valid, simple paths
  const TABS: { id: Tab; label: string; icon: string }[] = [
    {
      id: "home",
      label: "Home",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    },
    {
      id: "patients",
      label: "Patients",
      icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
    },
    { id: "doctors", label: "Doctors", icon: "M12 14l9-5-9-5-9 5 9 5z" },
    {
      id: "shops",
      label: "Shops",
      icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
    },
    {
      id: "appointments",
      label: "Appointments",
      icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    },
    {
      id: "orders",
      label: "Orders",
      icon: "M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4",
    },
    {
      id: "messages",
      label: "Messages",
      icon: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z",
    },
    {
      id: "doctor-controls",
      label: "Doctor Controls",
      icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
    },
    {
      id: "patient-history",
      label: "Patient History",
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    },
  ];

  const renderContent = useMemo(() => {
    if (loading)
      return (
        <div className="text-center p-8 text-text-muted-light dark:text-text-muted-dark">
          Loading data...
        </div>
      );

    switch (activeTab) {
      case "home":
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
              <StatCard
                title="Total Patients"
                value={data.patients.length}
                icon="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                color="border-blue-500 text-blue-500"
              />
              <StatCard
                title="Verified Doctors"
                value={data.doctors.length}
                icon="M12 14l9-5-9-5-9 5 9 5z"
                color="border-green-500 text-green-500"
              />
              <StatCard
                title="Registered Shops"
                value={data.shops.length}
                icon="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                color="border-yellow-500 text-yellow-500"
              />
              <StatCard
                title="Inbox Messages"
                value={data.messages.length}
                icon="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                color="border-purple-500 text-purple-500"
              />
              <StatCard
                title="Total Appointments"
                value={data.appointments.length}
                icon="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                color="border-indigo-500 text-indigo-500"
              />
              <StatCard
                title="Total Orders"
                value={data.orders.length}
                icon="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                color="border-pink-500 text-pink-500"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-card p-6 flex items-center justify-between shadow-lg border-l-4 border-gray-500">
                <div>
                  <h3 className="text-xl font-bold text-text-light dark:text-text-dark">
                    System Backup
                  </h3>
                  <p className="text-sm text-text-muted-light dark:text-text-muted-dark mt-1">
                    Export all system data to a JSON file for backup.
                  </p>
                </div>
                <button onClick={handleBackup} className="btn-secondary">
                  Export Data
                </button>
              </div>

              <div className="glass-card p-6 flex items-center justify-between shadow-lg border-l-4 border-green-500">
                <div>
                  <h3 className="text-xl font-bold text-text-light dark:text-text-dark">
                    Download Report
                  </h3>
                  <p className="text-sm text-text-muted-light dark:text-text-muted-dark mt-1">
                    Generate comprehensive report with all data.
                  </p>
                </div>
                <button onClick={handleDownloadReport} className="btn-primary">
                  Download Report
                </button>
              </div>
            </div>
          </div>
        );
      case "patients":
      case "doctors":
      case "messages":
        const currentData = data[activeTab as keyof typeof data] as any[];
        const tableHeaders = {
          patients: ["Name", "Email", "Phone", "Address"],
          doctors: [
            "Name",
            "Qualification",
            "Email",
            "Location",
            "License No.",
            "Specialization",
          ],
          messages: ["From", "Email", "Phone", "Message"],
        };
        const headers =
          tableHeaders[activeTab as "patients" | "doctors" | "messages"];

        return (
          <div className="overflow-x-auto glass-card shadow-lg">
            <table className="min-w-full">
              <thead className="border-b border-white/20 dark:border-white/10">
                <tr>
                  {headers.map((h) => (
                    <th
                      key={h}
                      className="py-3 px-4 text-left text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/20 dark:divide-white/10">
                {currentData.length > 0 ? (
                  currentData.map((item: any) => {
                    let rowData: string[];
                    if (activeTab === "patients")
                      rowData = [
                        `${item.firstName || ""} ${item.lastName || ""}`,
                        item.email || "N/A",
                        item.phone || "N/A",
                        formatAddress(item.address),
                      ];
                    else if (activeTab === "doctors")
                      rowData = [
                        item.name || "N/A",
                        item.qualification || "N/A",
                        item.email || "N/A",
                        item.location || "N/A",
                        item.license || "N/A",
                        item.specialization || "N/A",
                      ];
                    else
                      rowData = [
                        item.name || "N/A",
                        item.email || "N/A",
                        item.phone || "N/A",
                        item.message || "N/A",
                      ];

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors group"
                      >
                        {rowData.map((cellData, idx) => (
                          <td
                            key={idx}
                            className="py-3 px-4 text-sm text-text-light dark:text-text-dark whitespace-nowrap relative"
                          >
                            {idx === 0 && (
                              <div className="absolute left-0 top-0 h-full w-1 bg-primary transform scale-y-0 group-hover:scale-y-100 transition-transform duration-300 ease-out"></div>
                            )}
                            {activeTab === "messages" && idx === 3 ? (
                              <span
                                className="block max-w-xs truncate"
                                title={cellData}
                              >
                                {cellData}
                              </span>
                            ) : (
                              cellData
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={headers.length}
                      className="p-6 text-center text-gray-500"
                    >
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        );
      case "shops":
        return <AdminShops shops={data.shops} />;
      case "appointments":
        return <AdminAppointments />;
      case "orders":
        return <AdminOrders />;
      case "doctor-controls":
        return <AdminDoctorControls />;
      case "patient-history":
        return <AdminPatientHistory />;
      default:
        return null;
    }
  }, [activeTab, data, loading]);

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="md:w-64 flex-shrink-0">
        <h1 className="text-2xl font-bold mb-6 text-text-light dark:text-text-dark">
          Admin Panel
        </h1>
        <nav className="flex md:flex-col space-x-2 md:space-x-0 md:space-y-2 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-3 text-left py-2 px-4 rounded-lg font-semibold transition-colors w-full ${
                activeTab === tab.id
                  ? "bg-primary text-white shadow-lg"
                  : "text-text-muted-light dark:text-text-muted-dark hover:bg-primary/10 hover:text-text-light dark:hover:text-text-dark"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d={tab.icon}
                />
              </svg>
              <span className="whitespace-nowrap">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>
      <main className="flex-grow">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderContent}
        </motion.div>
      </main>
    </div>
  );
};

export default AdminDashboard;
