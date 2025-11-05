import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'events',
        loadComponent: () =>
          import('../pages/event/events/events.page').then((m) => m.EventsPage),
      },
      {
        path: 'members',
        loadComponent: () =>
          import('../pages/member/members/members.page').then(
            (m) => m.MembersPage
          ),
      },
       {
        path: 'caregroups',
        loadComponent: () =>
          import('../pages/caregroup/caregroups/caregroups.page').then(
            (m) => m.CaregroupsPage
          ),
      },
      {
        path: 'member-detail/:id',
        loadComponent: () =>
          import('../pages/member/member-detail/member-detail.page').then(
            (m) => m.MemberDetailPage
          ),
      },
      // {
      //   path: 'tabs/add-member',
      //   loadComponent: () =>
      //     import('../pages/member/add-member/add-member.page').then(
      //       (m) => m.AddMemberPage
      //     ),
      // },
      {
        path: 'tabs/member/edit/:id',
        loadComponent: () =>
          import('../pages/member/edit-member/edit-member.page').then(
            (m) => m.EditMemberPage
          ),
      },
      // {
      //   path: 'tabs/add-event',
      //   loadComponent: () =>
      //     import('../pages/event/add-event/add-event.page').then(
      //       (m) => m.AddEventPage
      //     ),
      // },
      {
        path: 'event-detail/:id',
        loadComponent: () =>
          import('../pages/event/event-detail/event-detail.page').then(
            (m) => m.EventDetailPage
          ),
      },
      {
        path: 'caregroup-detail/:id',
        loadComponent: () =>
          import('../pages/caregroup/caregroup-detail/caregroup-detail.page').then(
            (m) => m.CaregroupDetailPage
          ),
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
    redirectTo: '/tabs/members',
    pathMatch: 'full',
  },
];
