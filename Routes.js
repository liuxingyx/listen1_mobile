import React from 'react';
import { connect } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'react-native';
import { withTheme, ThemeProvider } from 'styled-components';

import { blackTheme, whiteTheme } from './src/config/theme';
import { ThemeFlex } from './src/components';

import PlaylistTabs from './src/views/playlist/playlist-tabs.screen';
import NavHeader from './src/views/playlist/nav-header.screen';
import Playlist from './src/views/playlist/playlist.screen';
import BackgroundPlayer from './src/views/player/background-player.screen';
import ModalPlayerContainer from './src/views/player/modal-player-container.screen';
import MiniPlayer from './src/views/player/mini-player.screen';
import Setting from './src/views/setting/setting.screen';
import CreatePlaylist from './src/views/myplaylist/create-playlist.screen';
import ReOrder from './src/views/myplaylist/reorder.screen';
import ModalLiteContainer from './src/views/player/modal-lite-container.screen';
import ImportPlaylist from './src/views/myplaylist/import-playlist.screen';
import About from './src/views/setting/about.screen';
import ImportLocal from './src/views/setting/import-local.screen';
import ImportNetwork from './src/views/setting/import-network.screen';
import ExportLocal from './src/views/setting/export-local.screen';

const Stack = createStackNavigator();

const MainStack = ({ theme }) => (
  <Stack.Navigator
    initialRouteName="Home"
    screenOptions={{
      headerBackTitle: null,
      headerStyle: { backgroundColor: theme?.windowColor || '#fff' },
    }}
  >
    <Stack.Screen name="Home" component={PlaylistTabs} options={{
      headerTitle: () => <NavHeader theme={theme} />,
    }} />
    <Stack.Screen name="Details" component={Playlist} />
    <Stack.Screen name="Setting" component={Setting} />
    <Stack.Screen name="CreatePlaylist" component={CreatePlaylist} />
    <Stack.Screen name="ImportPlaylist" component={ImportPlaylist} />
    <Stack.Screen name="ReOrder" component={ReOrder} />
    <Stack.Screen name="About" component={About} />
    <Stack.Screen name="ImportLocal" component={ImportLocal} />
    <Stack.Screen name="ImportNetwork" component={ImportNetwork} />
    <Stack.Screen name="ExportLocal" component={ExportLocal} />
  </Stack.Navigator>
);

const ThemeStatusBar = withTheme(({ theme }) => {
  return (
    <StatusBar backgroundColor={theme.windowColor} barStyle={theme.barStyle} />
  );
});

class App extends React.Component {
  render() {
    const theme = this.props.settingState.theme === 'black' ? blackTheme : whiteTheme;
    return (
      <ThemeProvider theme={theme}>
        <ThemeFlex>
          <NavigationContainer>
            <MainStack theme={theme} />
          </NavigationContainer>
          <ThemeStatusBar />
          <BackgroundPlayer />
          <MiniPlayer />
          <ModalPlayerContainer />
          <ModalLiteContainer />
        </ThemeFlex>
      </ThemeProvider>
    );
  }
}

const mapStateToProps = ({ settingState }) => ({
  settingState,
});

export default connect(mapStateToProps)(App);