import React from 'react';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { persistStore, persistReducer } from 'redux-persist';
import { Text, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import axios from 'axios';

import Routes from './Routes';
import reducer from './src/redux/reducer';

const isDebugMode = __DEV__;

if (isDebugMode) {
  axios.interceptors.request.use(
    (config) => {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] 🚀 REQUEST: ${config.method?.toUpperCase()} ${config.url}`);
      if (config.params) {
        console.log(`[${timestamp}] 📋 REQUEST PARAMS:`, config.params);
      }
      if (config.data) {
        console.log(`[${timestamp}] 📋 REQUEST DATA:`, config.data);
      }
      return config;
    },
    (error) => {
      const timestamp = new Date().toISOString();
      console.error(`[${timestamp}] ❌ REQUEST ERROR:`, error);
      return Promise.reject(error);
    }
  );

  axios.interceptors.response.use(
    (response) => {
      const timestamp = new Date().toISOString();
      const status = response.status;
      const config = response.config;
      console.log(`[${timestamp}] ✅ RESPONSE: ${status} ${config.method?.toUpperCase()} ${config.url}`);
      if (Platform.OS === 'web' || !__DEV__) {
        console.log(`[${timestamp}] 📦 RESPONSE DATA:`, response.data);
      } else {
        console.log(`[${timestamp}] 📦 RESPONSE DATA:`, JSON.stringify(response.data, null, 2).slice(0, 1000));
      }
      return response;
    },
    (error) => {
      const timestamp = new Date().toISOString();
      const config = error.config;
      console.error(`[${timestamp}] ❌ RESPONSE ERROR: ${error.response?.status || 'Network Error'} ${config?.method?.toUpperCase()} ${config?.url}`);
      if (error.response?.data) {
        console.error(`[${timestamp}] 📦 ERROR DATA:`, error.response.data);
      }
      return Promise.reject(error);
    }
  );
}

// Note: Playground provide quick environment for testing component
// replace `<Routes/>` with component for testing

// import SortPlayground from './src/views/dev/sort-playground.screen';
// import ModalPlayground from './src/views/dev/modal-playground.screen';
// import NetworkPlayground from './src/views/dev/network-playground.screen';
// import ToastPlayground from './src/views/dev/toast-playground.screen';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  blacklist: ['searchState', 'modalState', 'playerState'],
  timeout: null,
  debug: false,
};

const persistedReducer = persistReducer(persistConfig, reducer);

const store = createStore(persistedReducer);
const persistor = persistStore(store, null, () => {
  console.log('redux-persist rehydration complete');
});

// config Text not changed by system font scale
Text.defaultProps = Text.defaultProps || {};
Text.defaultProps.allowFontScaling = false;

export default class App extends React.Component {
  render() {
    return (
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <Routes />
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    );
  }
}
