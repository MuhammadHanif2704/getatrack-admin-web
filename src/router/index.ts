import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import LoginPage from "@/pages/auth/LoginPage.vue";
import DashboardPage from "@/pages/dashboard/DashboardPage.vue";
import ShipmentsPage from "@/pages/shipments/ShipmentsPage.vue";
import ShipmentDetailPage from "@/pages/shipments/ShipmentDetailPage.vue";
import ManifestsPage from "@/pages/manifests/ManifestsPage.vue";
import ManifestDetailPage from "@/pages/manifests/ManifestDetailPage.vue";
import CouriersPage from "@/pages/couriers/CouriersPage.vue";
import TrackingPage from "@/pages/tracking/TrackingPage.vue";
import ContactsPage from "@/pages/master-data/ContactsPage.vue";
import CitiesPage from "@/pages/master-data/CitiesPage.vue";
import CountriesPage from "@/pages/master-data/CountriesPage.vue";
import ContactCategoriesPage from "@/pages/master-data/ContactCategoriesPage.vue";
import ServiceTypesPage from "@/pages/master-data/ServiceTypesPage.vue";
import ShipmentTypesPage from "@/pages/master-data/ShipmentTypesPage.vue";
import ServiceAreasPage from "@/pages/master-data/ServiceAreasPage.vue";
import ReportsPage from "@/pages/reports/ReportsPage.vue";
import ProfilePage from "@/pages/profile/ProfilePage.vue";
import { useAuthStore } from "@/stores/authStore";

const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "login",
    component: LoginPage,
    meta: {
      title: "Login",
      guestOnly: true,
    },
  },
  {
    path: "/",
    component: AdminLayout,
    redirect: "/dashboard",
    meta: {
      requiresAuth: true,
    },
    children: [
      {
        path: "dashboard",
        name: "dashboard",
        component: DashboardPage,
        meta: {
          title: "Dashboard",
          section: "Utama",
        },
      },
      {
        path: "shipments",
        name: "shipments",
        component: ShipmentsPage,
        meta: {
          title: "Shipments",
          section: "Operasional",
        },
      },
      {
        path: "shipments/:id",
        name: "shipment-detail",
        component: ShipmentDetailPage,
        meta: {
          title: "Detail Shipment",
          section: "Operasional",
        },
      },
      {
        path: "manifests",
        name: "manifests",
        component: ManifestsPage,
        meta: {
          title: "Manifests",
          section: "Operasional",
        },
      },
      {
        path: "manifests/:id",
        name: "manifest-detail",
        component: ManifestDetailPage,
        meta: {
          title: "Detail Manifest",
          section: "Operasional",
        },
      },
      {
        path: "couriers",
        name: "couriers",
        component: CouriersPage,
        meta: {
          title: "Couriers",
          section: "Operasional",
        },
      },
      {
        path: "tracking",
        name: "tracking",
        component: TrackingPage,
        meta: {
          title: "Tracking",
          section: "Operasional",
        },
      },
      {
        path: "master-data/contacts",
        name: "master-contacts",
        component: ContactsPage,
        meta: {
          title: "Data Kontak",
          section: "Master Data",
        },
      },
      {
        path: "master-data/cities",
        name: "master-cities",
        component: CitiesPage,
        meta: {
          title: "Data Kota",
          section: "Master Data",
        },
      },
      {
        path: "master-data/countries",
        name: "master-countries",
        component: CountriesPage,
        meta: {
          title: "Data Negara",
          section: "Master Data",
        },
      },
      {
        path: "master-data/contact-categories",
        name: "master-contact-categories",
        component: ContactCategoriesPage,
        meta: {
          title: "Kategori Kontak",
          section: "Master Data",
        },
      },
      {
        path: "master-data/service-types",
        name: "master-service-types",
        component: ServiceTypesPage,
        meta: {
          title: "Jenis Layanan",
          section: "Master Data",
        },
      },
      {
        path: "master-data/shipment-types",
        name: "master-shipment-types",
        component: ShipmentTypesPage,
        meta: {
          title: "Jenis Pengiriman",
          section: "Master Data",
        },
      },
      {
        path: "master-data/service-areas",
        name: "master-service-areas",
        component: ServiceAreasPage,
        meta: {
          title: "Area Layanan",
          section: "Master Data",
        },
      },
      {
        path: "reports",
        name: "reports",
        component: ReportsPage,
        meta: {
          title: "Reports",
          section: "Analitik",
        },
      },
      {
        path: "profile",
        name: "profile",
        component: ProfilePage,
        meta: {
          title: "Profil Admin",
          section: "Akun",
        },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/dashboard",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: "login" });
    return;
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    next({ name: "dashboard" });
    return;
  }

  next();
});

router.afterEach((to) => {
  const pageTitle = to.meta.title ? String(to.meta.title) : "";
  document.title = pageTitle
    ? `${pageTitle} | GeTaTrack Admin`
    : "GeTaTrack Admin";
});

export default router;