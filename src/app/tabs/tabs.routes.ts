import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'tab1',
        loadComponent: () =>
          import('../tab1/tab1.page').then((m) => m.Tab1Page),
      },
      {
        path: 'members',
        loadComponent: () =>
          import('../pages/member/members/members.page').then((m) => m.MembersPage),
      },
      {
        path: 'member-detail/:id',
       loadComponent: () => import('../pages/member/member-detail/member-detail.page').then(m => m.MemberDetailPage)
      },
      {
        path: 'tabs/add-member',
        loadComponent: () =>
        import('../pages/member/add-member/add-member.page').then((m) => m.AddMemberPage),
      },
      {
        path: 'tabs/member/edit/:id',
        loadComponent: () => import('../pages/member/edit-member/edit-member.page').then(m => m.EditMemberPage)
      },


      {
        path: 'tab2',
        loadComponent: () =>
          import('../tab2/tab2.page').then((m) => m.Tab2Page),
      },
      {
        path: 'tab3',
        loadComponent: () =>
          import('../tab3/tab3.page').then((m) => m.Tab3Page),
      },
      {
        path: '',
        redirectTo: '/tabs/tab1',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/tab1',
    pathMatch: 'full',
  },
];
