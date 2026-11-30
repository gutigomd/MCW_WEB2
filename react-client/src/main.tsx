import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router';
import { store } from './app/store';
import { router } from './app/router';
import { UiPreferencesProvider } from './shared/context/UiPreferencesContext';
import './shared/styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <UiPreferencesProvider>
        <RouterProvider router={router} />
      </UiPreferencesProvider>
    </Provider>
  </React.StrictMode>
);
