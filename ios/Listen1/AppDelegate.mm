#import "AppDelegate.h"

#import <React/RCTBundleURLProvider.h>
#import <React/RCTRootView.h>

@implementation AppDelegate
//https://raw.giteeusercontent.com/liuxingYX/Tool/raw/master/listen1_backup.json?metadata=eyJyIjoibWFzdGVyIiwiZnAiOiJsaXN0ZW4xX2JhY2t1cC5qc29uIiwidWlkIjoxOTE2NTc4LCJwaWQiOjEwNjY3MzU0LCJzdG8iOiJnaXQtc2hhcmRpbmctc3RvLTQydC0wMDMiLCJycCI6InJlcG9zL2NmLzVlL2NmNWVlZmM2NjRmOTkzOGM3Y2ZkMTg2NDVkZmEzY2QxNDg5ZmQ4NjkwMWZiZGRlYjNjOTMwN2Y5ZTRiZDBlNjMuZ2l0IiwiZXhwaXJlX2F0IjoxNzgxMjUxODAwfQ&signature=eya38uD9Izd3t-FbSTjU1ACNNCbrL-9FWPypQGyOfSk
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [[UIApplication sharedApplication] beginReceivingRemoteControlEvents];
  
  RCTBridge *bridge = [[RCTBridge alloc] initWithDelegate:self launchOptions:launchOptions];
  RCTRootView *rootView = [[RCTRootView alloc] initWithBridge:bridge
                                                   moduleName:@"Listen1"
                                            initialProperties:nil];

  rootView.backgroundColor = [[UIColor alloc] initWithRed:1.0f green:1.0f blue:1.0f alpha:1];

  self.window = [[UIWindow alloc] initWithFrame:[UIScreen mainScreen].bounds];
  UIViewController *rootViewController = [UIViewController new];
  rootViewController.view = rootView;
  self.window.rootViewController = rootViewController;
  [self.window makeKeyAndVisible];
  
  return YES;
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
#if DEBUG
  // 方式1：使用默认的 RCTBundleURLProvider（自动检测）
//  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
    
  // 方式2：手动指定服务器地址
  return [NSURL URLWithString:@"http://192.168.3.254:8081/index.bundle?platform=ios"];
  
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

@end



