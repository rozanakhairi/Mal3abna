
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {

  scrollToFields() {
    document.getElementById('fields')?.scrollIntoView({
      behavior: 'smooth'
    });
  }

}

