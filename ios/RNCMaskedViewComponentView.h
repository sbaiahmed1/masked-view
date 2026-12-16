#ifdef RCT_NEW_ARCH_ENABLED

#import <React/RCTViewComponentView.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Fabric implementation of RNCMaskedView.
 *
 * The first child is the mask: it is set as the view's `maskView` instead
 * of being added as a subview. The other children are the content.
 */
@interface RNCMaskedViewComponentView : RCTViewComponentView

@end

NS_ASSUME_NONNULL_END

#endif
