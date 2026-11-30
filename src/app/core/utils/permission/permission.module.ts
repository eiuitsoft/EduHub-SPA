import { NgModule } from '@angular/core';
import { IsGrantedDirective } from './directive/is-granted.directive';

@NgModule({
    imports: [],
    exports: [IsGrantedDirective],
    declarations: [IsGrantedDirective],
    providers: [],
})
export class PermissionModule { }
