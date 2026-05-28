# Backoffice

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 9.1.9.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI README](https://github.com/angular/angular-cli/blob/master/README.md).

<!-- prettier-ignore-start -->

~> tree /madonna
/madonna
|--e2e
|--node_modules
|--src
| |--app
| | |--evisa
| | | |--components
| | | | |--dashboard
| | | | | |--graph
| | | | | |--dashboard-routing.module.ts
| | | | | |--dashboard.component.ts
| | | | | |--dashboard.module.ts
| | | | |--reports
| | | | |--sso-dashboard
| | | | | |--mission-list
| | | | | |--sso-dashboard-routing.module.ts
| | | | | |--sso-dashboard.component.html
| | | | | |--sso-dashboard.component.ts
| | | | | |--sso-dashboard.module.ts
| | | | |--super-admin
| | | | | |--masters
| | | | | | |--checklist
| | | | | | |--create-route
| | | | | | |--editTableRow
| | | | | | |--employee-hierarchy
| | | | | | |--lsttable
| | | | | | |--product-configuration
| | | | | | |--roles-hierarchy
| | | | | | |--user-management
| | | | | | |--masters.component.html
| | | | | | |--masters.component.ts
| | | | | |--super-admin-routing.module.ts
| | | | | |--super-admin.component.html
| | | | | |--super-admin.component.ts
| | | | | |--super-admin.module.ts
| | | | |--workspace
| | | | | |--application-details
| | | | | |--detail-layout
| | | | | |--event-history
| | | | | |--field-history
| | | | | |--status
| | | | | |--workspace.component.html
| | | | | |--workspace.component.ts
| | | |--evisa-routing.module.ts
| | | |--evisa.component.ts
| | | |--evisa.component.html
| | |--app.component.ts
| | |--app.component.html
| | |--app-routing.module.ts
| | |--ngx-ui.config.ts
| | |--npm-env-config.ts
| |--login
| |--mock
| | |--mock-data.service.ts
| | |--mock-schema.json
| |--reset-password
| |--shared
| | |--animation
| | |--authorization
| | | |--auth.guard.ts
| | | |--network-aware-preload-strategy.service.ts
| | |--components
| | | |--change-password
| | | |--date-rangepicker
| | | |--error
| | | |--filter-dropdown
| | | |--navbar
| | | |--scroll-container
| | | |--session-management
| | |--directives
| | | |--uppercase.directive.ts
| | |--http-cache-interceptors
| | |--json
| | | |--constants.json
| | | |--message.json
| | |--models
| | |--services
| | | |--applicationlevelcommon.service.ts
| | | |--datashare.service.ts
| | | |--http-interceptor.service.ts
| | | |--master.service.ts
| | | |--session.service.ts
| | |--subsink
| | | |--sub-sink.ts
| | | |--unsubscribe-adapter.ts
| | |--utility
| | | |--pipes
| | | |--services
| | | | |--http.service.ts
| | | | |--permission-filter.service.ts
| | | | |--utility.service.ts
| | |--material.module.ts
| | |--shared.module.ts
| |--index.html
| |--style.scss
|--angular.json
|--karma.conf.js
|--package.json
|--proxy.conf.json
|--tsconfig.json

<!-- dashboard component contains the graphical data based on nationality, status and visa category -->
<!-- reports - sales, admin and client reports. Reports can be filter by date, visa category etc-->
<!-- sso-dashboard - SSO user can login into different missions-->
<!-- super-admin - A super admin user can create/update master data, also a super admin user can assign roles-->
<!-- workspace - once the user is logged in, workspace component is the landing page. it contains a list of all submitted/in-progress evoa applications -->
<!-- login - it includes user login page and forgot password/reset password>
<!-- mock - this folder contains mock-schema json where all the missions dynamic schema json's copy is available>
<!-- shared - the components/models/services/directives which are all shared throughout the appln is here in this folder >
<!-- prettier-ignore-end -->
