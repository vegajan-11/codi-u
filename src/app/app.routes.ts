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
  path: 'tabs/add-member',
  loadComponent: () =>
    import('./pages/member/add-member/add-member.page').then((m) => m.AddMemberPage),
},
  {
    path: 'edit-member',
    loadComponent: () => import('./pages/member/edit-member/edit-member.page').then( m => m.EditMemberPage)
  },
   {
        path: 'tabs/member/edit/:id',
        loadComponent: () => import('./pages/member/edit-member/edit-member.page').then(m => m.EditMemberPage)
      },

];
