#ifdef RCT_NEW_ARCH_ENABLED

#import "RNCMaskedViewComponentView.h"

#import <react/renderer/components/RNMaskedViewSpec/ComponentDescriptors.h>
#import <react/renderer/components/RNMaskedViewSpec/Props.h>
#import <react/renderer/components/RNMaskedViewSpec/RCTComponentViewHelpers.h>

#import "RCTFabricComponentsPlugins.h"

using namespace facebook::react;

@interface RNCMaskedViewComponentView () <RCTRNCMaskedViewViewProtocol>
@end

@implementation RNCMaskedViewComponentView {
  UIView *_mask;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
  return concreteComponentDescriptorProvider<RNCMaskedViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const RNCMaskedViewProps>();
    _props = defaultProps;
  }
  return self;
}

#pragma mark - Children

// MaskedView always renders the mask wrapper as its first child, so index 0
// is the mask. Every other child is content: it goes through the regular
// RCTViewComponentView path, one index lower, so clipping containers and
// removeClippedSubviews keep working.

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  if (index == 0) {
    _mask = childComponentView;
    [self applyMask];
    return;
  }
  [super mountChildComponentView:childComponentView index:index - 1];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  if (childComponentView == _mask) {
    _mask = nil;
    self.maskView = nil;
    return;
  }
  [super unmountChildComponentView:childComponentView index:index - 1];
}

#pragma mark - Mask

- (void)applyMask
{
  if (_mask == nil) {
    if (self.maskView != nil) {
      self.maskView = nil;
    }
    return;
  }
  if (self.maskView == _mask && self.layer.mask == _mask.layer) {
    return;
  }
  // RCTViewComponentView may have replaced layer.mask behind UIKit's back,
  // which leaves maskView stale; clear it so the assignment takes effect.
  self.maskView = nil;
  self.maskView = _mask;
}

// RCTViewComponentView redraws its background, borders and shadows from these
// two methods, and resets layer.mask for overflow clipping while doing so.
// Keep all of that, then put the mask back so that it applies to the whole
// view, background included, as it does on Android.

- (void)finalizeUpdates:(RNComponentViewUpdateMask)updateMask
{
  [super finalizeUpdates:updateMask];
  [self applyMask];
}

- (void)traitCollectionDidChange:(UITraitCollection *)previousTraitCollection
{
  [super traitCollectionDidChange:previousTraitCollection];
  [self applyMask];
}

- (void)prepareForRecycle
{
  [super prepareForRecycle];
  _mask = nil;
  self.maskView = nil;
}

@end

Class<RCTComponentViewProtocol> RNCMaskedViewCls(void)
{
  return RNCMaskedViewComponentView.class;
}

#endif
