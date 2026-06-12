import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { useNavigation } from '@react-navigation/native';
import { search } from '../../redux/actions';

const ModalBackButton = styled.TouchableOpacity`
  width: 40;
  height: 40;
  flex: 0 40px;
  align-items: center;
  justify-content: center;
`;
const SettingButton = styled.TouchableOpacity`
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
`;

const SearchContainer = styled.View`
  flex: 0.7;
  max-width: 300px;
  min-width: 200px;
  height: 36px;
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 18px;
  flex-direction: row;
  align-items: center;
  padding-horizontal: 12px;
  margin-horizontal: 8px;
`;

const SearchInput = styled.TextInput`
  flex: 1;
  font-size: 14px;
  color: #333;
`;

const ClearButton = styled.TouchableOpacity`
  padding: 4px;
`;

const NavHeaderComponent = ({ dispatch, theme }) => {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [isFocus, setIsFocus] = useState(false);
  const inputRef = useRef(null);

  const onFocus = () => {
    setIsFocus(true);
  };

  const onSubmit = () => {
    dispatch(search(searchText));
  };

  const onBack = () => {
    setSearchText('');
    setIsFocus(false);
    dispatch(search(''));
    if (inputRef.current) {
      inputRef.current.blur();
    }
  };

  const onSetting = () => {
    if (navigation && navigation.navigate) {
      navigation.navigate('Setting');
    } else {
      console.warn('[NavHeader] navigation is not available');
    }
  };

  const updateSearch = (text) => {
    setSearchText(text);
  };

  const clearSearch = () => {
    setSearchText('');
    setIsFocus(false);  // 退出搜索模式
    dispatch(search(''));
    if (inputRef.current) {
      inputRef.current.blur();
    }
  };

  console.log('[NavHeader] Rendering, theme:', theme);
  console.log('[NavHeader] searchText:', searchText, 'isFocus:', isFocus);

  return (
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
      }}
    >
      {!isFocus ? (
        <Text
          style={{
            flex: 0,
            flexBasis: 80,
            fontSize: 20,
            textAlign: 'center',
            color: theme?.primaryColor || '#000',
            fontWeight: 'bold',
          }}
        >
          Listen1
        </Text>
      ) : (
        <ModalBackButton onPress={onBack}>
          <Icon
            name="arrow-back"
            size={25}
            color={theme?.primaryColor || '#000'}
          />
        </ModalBackButton>
      )}

      <SearchContainer>
        <Icon
          name="search"
          size={18}
          color="#999"
          style={{ marginRight: 8 }}
        />
        <SearchInput
          ref={inputRef}
          value={searchText}
          onChangeText={updateSearch}
          onSubmitEditing={onSubmit}
          onFocus={onFocus}
          placeholder="输入歌曲名，歌手或专辑"
          placeholderTextColor="#999"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchText !== '' && (
          <ClearButton onPress={clearSearch}>
            <Icon
              name="close"
              size={16}
              color="#999"
            />
          </ClearButton>
        )}
      </SearchContainer>

      {!isFocus ? (
        <SettingButton onPress={onSetting}>
          <Icon
            name="menu"
            size={28}
            color={theme?.secondaryColor || '#666'}
          />
        </SettingButton>
      ) : null}
    </View>
  );
};

const NavHeader = connect()(NavHeaderComponent);

export default NavHeader;
