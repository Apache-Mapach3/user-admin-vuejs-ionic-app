import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteLocationNormalized } from 'vue-router';
import type { UseCases } from '../../application/ports/in/use-cases';
import type { UserRole } from '../../domain/constants/user';
const AuthView = () => import('./views/AuthView.vue');
const HomeView = () => import('./views/HomeView.vue');
const UsersView = () => import('./views/UsersView.vue');
const UserFormView = () => import('./views/UserFormView.vue');
const CountriesView = () => import('./views/CountriesView.vue');
const CountryFormView = () => import('./views/CountryFormView.vue');
const ReportsView = () => import('./views/ReportsView.vue');
const CountriesByContinentReport = () => import('./views/reports/CountriesByContinentReport.vue');
const CountriesByPopulationReport = () => import('./views/reports/CountriesByPopulationReport.vue');
const UsersByStatusReport = () => import('./views/reports/UsersByStatusReport.vue');
const UsersByDateReport = () => import('./views/reports/UsersByDateReport.vue');
const ForgotPasswordView = () => import('./views/ForgotPasswordView.vue');
const ResetPasswordView = () => import('./views/ResetPasswordView.vue');
const AccountView = () => import('./views/AccountView.vue');
export function createAppRouter(app: UseCases) {
  const router = createRouter({ history: createWebHistory(), routes: [
    { path: '/login', component: AuthView, meta: { public: true } },
    { path: '/registro', component: UserFormView, meta: { public: true, register: true } },
    { path: '/recuperar-clave', component: ForgotPasswordView, meta: { public: true } },
    { path: '/restablecer-clave', component: ResetPasswordView, meta: { public: true } },
    { path: '/', component: HomeView },
    { path: '/cuenta', component: AccountView },
    { path: '/usuarios', component: UsersView, meta: { roles: ['ADMIN', 'REVIEWER'] } },
    { path: '/usuarios/crear', component: UserFormView, meta: { roles: ['ADMIN', 'REVIEWER'] } },
    { path: '/usuarios/:id/editar', component: UserFormView, meta: { roles: ['ADMIN', 'REVIEWER'] } },
    { path: '/paises', component: CountriesView },
    { path: '/paises/crear', component: CountryFormView, meta: { roles: ['ADMIN'] } },
    { path: '/paises/:id/editar', component: CountryFormView },
    { path: '/reportes', component: ReportsView },
    { path: '/reportes/paises/continente', component: CountriesByContinentReport },
    { path: '/reportes/paises/habitantes', component: CountriesByPopulationReport },
    { path: '/reportes/usuarios/estado', component: UsersByStatusReport, meta: { roles: ['ADMIN', 'REVIEWER'] } },
    { path: '/reportes/usuarios/fecha', component: UsersByDateReport, meta: { roles: ['ADMIN', 'REVIEWER'] } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ] });
  router.beforeEach((to: RouteLocationNormalized) => {
    const session = app.currentSession();
    if (!to.meta.public && !session) return { path: '/login', query: { redirect: to.fullPath } };
    const roles = to.meta.roles as UserRole[] | undefined;
    if (roles && (!session || !roles.includes(session.role))) return { path: '/' };
  });
  return router;
}
