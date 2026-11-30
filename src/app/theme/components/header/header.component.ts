import { AppState } from '@/theme/store/state';
import { ToggleSidebarMenu } from '@/theme/store/ui/actions';
import { Component, HostBinding, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';

const BASE_CLASSES = 'main-header navbar navbar-expand';
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  @HostBinding('class') classes: string = BASE_CLASSES;
  ngOnInit() { }

  constructor(private store: Store<AppState>) { }

  onToggleMenuSidebar() {
    this.store.dispatch(new ToggleSidebarMenu());
  }
}
