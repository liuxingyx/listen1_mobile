import React from 'react';
import { ScrollView, TextInput } from 'react-native';
import { Button } from 'react-native-elements';
import { connect } from 'react-redux';
import styled, { withTheme } from 'styled-components';
import axios from 'axios';
import StateJsonConvert from '../../modules/state-json-convert';
import { ThemeFlex, PrimaryText } from '../../components';
import { showToast } from '../../modules/toast';
import { recoverData } from '../../redux/actions';

const Preview = styled(ScrollView)`
  flex: 0 200px;
  margin-bottom: 20px;
`;

const UrlInput = styled.TextInput`
  height: 40px;
  border-width: 1px;
  border-color: ${props => props.theme.borderColor};
  border-radius: 8px;
  padding-horizontal: 12px;
  margin-bottom: 15px;
`;

class ImportNetwork extends React.Component {
    static navigationOptions = ({ screenProps }) => {
        return {
            title: '网络导入',
            headerTintColor: screenProps.theme.primaryColor,
            headerStyle: { backgroundColor: screenProps.theme.windowColor },
        };
    };
    props: {
        dispatch: Function,
    };
    constructor(props) {
        super(props);
        this.state = {
            url: '',
            jsonString: '',
            isValidJson: false,
            isLoading: false
        };
        this.onPressFetch = this.onPressFetch.bind(this);
        this.onPressRecover = this.onPressRecover.bind(this);
        this.onUrlChange = this.onUrlChange.bind(this);
    }

    onUrlChange(text) {
        this.setState({ url: text });
    }

    onPressFetch = () => {
        const { url } = this.state;
        if (!url.trim()) {
            return showToast('请输入备份文件的 URL');
        }

        this.setState({ isLoading: true });

        axios.get(url)
            .then(response => {
                const jsonString = typeof response.data === 'object'
                    ? JSON.stringify(response.data)
                    : String(response.data);

                try {
                    JSON.parse(jsonString);
                    this.setState({ jsonString, isValidJson: true, isLoading: false });
                    showToast('获取成功');
                } catch {
                    this.setState({ jsonString: '', isValidJson: false, isLoading: false });
                    showToast('获取的内容不是有效的 JSON');
                }
            })
            .catch(error => {
                this.setState({ isLoading: false });
                console.error('[ImportNetwork] Fetch error:', error);
                showToast('获取失败，请检查网络和 URL');
            });
    };

    onPressRecover = () => {
        const json = JSON.parse(this.state.jsonString);
        const state = StateJsonConvert.getState(json);

        this.props.dispatch(recoverData(state));
        showToast('恢复成功,请返回');
    };

    render() {
        return (
            <ThemeFlex style={{ padding: 20 }}>
                <PrimaryText style={{ marginBottom: 10 }}>
                    从网络 URL 导入备份文件
                </PrimaryText>

                <UrlInput
                    placeholder="请输入备份文件的 URL"
                    value={this.state.url}
                    onChangeText={this.onUrlChange}
                    placeholderTextColor="#999"
                />

                <Button
                    title={this.state.isLoading ? '加载中...' : '获取备份'}
                    disabled={this.state.isLoading || !this.state.url.trim()}
                    onPress={this.onPressFetch}
                />

                {this.state.jsonString && (
                    <>
                        <Preview>
                            <PrimaryText> {this.state.jsonString}</PrimaryText>
                        </Preview>

                        {this.state.isValidJson && (
                            <Button
                                buttonStyle={{ backgroundColor: '#e1a900' }}
                                title="恢复（警告：将覆盖当前数据）"
                                onPress={this.onPressRecover}
                            />
                        )}
                    </>
                )}

                <PrimaryText style={{ marginTop: 10 }}>
                    提示：请确保 URL 指向一个有效的 JSON 备份文件
                </PrimaryText>
                <PrimaryText style={{ marginTop: 10 }}>
                    警告：恢复功能将覆盖当前所有的歌单信息，请谨慎操作。
                </PrimaryText>
            </ThemeFlex>
        );
    }
}

const mapStateToProps = ({ playerState, myPlaylistState }) => ({
    playerState,
    myPlaylistState,
});

export default connect(mapStateToProps)(withTheme(ImportNetwork));
