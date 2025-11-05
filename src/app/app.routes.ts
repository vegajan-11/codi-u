import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'members',
    loadComponent: () => import('./pages/member/members/members.page').then( m => m.MembersPage)
  },
  {
  path: 'tabs/member-detail/:id',
  loadComponent: () => import('./pages/member/member-detail/member-detail.page').then(m => m.MemberDetailPage)
  },
  {
    path: 'add-member',
    loadComponent: () => import('./pages/member/add-member/add-member.page').then( m => m.AddMemberPage)
  },
   {
  path: 'add-member',
  loadComponent: () =>
    import('./pages/member/add-member/add-member.page').then((m) => m.AddMemberPage),
},
  // {
  //   path: 'edit-member',
  //   loadComponent: () => import('./pages/member/edit-member/edit-member.page').then( m => m.EditMemberPage)
  // },
   {
        path: 'tabs/member/edit/:id',
        loadComponent: () => import('./pages/member/edit-member/edit-member.page').then(m => m.EditMemberPage)
      },
  {
    path: 'events',
    loadComponent: () => import('./pages/event/events/events.page').then( m => m.EventsPage)
  },
  {
    path: 'add-event',
    loadComponent: () => import('./pages/event/add-event/add-event.page').then( m => m.AddEventPage)
  },
   {
    path: 'event/edit/:id',
    loadComponent: () => import('./pages/event/edit-event/edit-event.page').then( m => m.EditEventPage)
  },
  {
    path: 'event-detail',
    loadComponent: () => import('./pages/event/event-detail/event-detail.page').then( m => m.EventDetailPage)
  },
  {
    path: 'edit-event',
    loadComponent: () => import('./pages/event/edit-event/edit-event.page').then( m => m.EditEventPage)
  },
  {
    path: 'caregroups',
    loadComponent: () => import('./pages/caregroup/caregroups/caregroups.page').then( m => m.CaregroupsPage)
  },
  {
    path: 'add-caregroup',
    loadComponent: () => import('./pages/caregroup/add-caregroup/add-caregroup.page').then( m => m.AddCaregroupPage)
  },
  {
    path: 'caregroup-detail',
    loadComponent: () => import('./pages/caregroup/caregroup-detail/caregroup-detail.page').then( m => m.CaregroupDetailPage)
  },
 {
    path: 'caregroup/edit/:id',
    loadComponent: () => import('./pages/caregroup/edit-caregroup/edit-caregroup.page').then( m => m.EditCaregroupPage)
  },

];
