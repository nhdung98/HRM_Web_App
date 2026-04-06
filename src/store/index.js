import { createStore } from 'vuex';
import auth from './modules/auth';
import employees from './modules/employees';
import requests from './modules/requests';
import news from './modules/news';
import attendance from './modules/attendance';
import payroll from './modules/payroll';

import settings from './modules/settings';
import timetable from './modules/timetable';
import notifications from './modules/notifications';

const store = createStore({
  modules: {
    auth,
    employees,
    requests,
    news,
    attendance,
    payroll,
    settings,
    timetable,
    notifications
  }
});

export default store;
