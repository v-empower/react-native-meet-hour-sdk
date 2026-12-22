import UIKit
import MeetHourSDK

@objc(MeetHour)
class MeetHour: NSObject {

    var vc: MeetHourViewController?

    @objc func hangUp() {
        DispatchQueue.main.async {
            self.vc?.mHView.hangUp()
        }
    }

    @objc func launchMeetHourView(_ options: NSDictionary, resolver resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
        DispatchQueue.main.async {
            if self.vc != nil {
                reject("launch_error", "A Meet Hour meeting is already open.", nil)
                return
            }

            if ((options["room"] as? String) ?? "").isEmpty {
                reject("launch_error", "options.room must not be empty.", nil)
                return
            }

            // Present from the top-most view controller, whatever the root is
            // (navigation controller, tab bar, a plain view controller or a modal).
            guard let presenter = MeetHour.topViewController() else {
                reject("launch_error", "No view controller to present the meeting from.", nil)
                return
            }

            let _vc = MeetHourViewController()
            _vc.resolver = resolve
            _vc.conferenceOptions = MeetHourUtil.buildConferenceOptions(options)
            _vc.onClose = {
                self.vc = nil
            }

            let container = UINavigationController(rootViewController: _vc)
            container.modalPresentationStyle = .fullScreen
            container.setNavigationBarHidden(true, animated: false)

            self.vc = _vc
            presenter.present(container, animated: true, completion: nil)
        }
    }

    @objc func launch(_ options: NSDictionary, resolver resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
        launchMeetHourView(options, resolver: resolve, rejecter: reject)
    }

    /// The key window's top-most view controller. Works with and without scenes.
    static func topViewController() -> UIViewController? {
        var window: UIWindow? = UIApplication.shared.delegate?.window ?? nil
        if window == nil {
            window = UIApplication.shared.connectedScenes
                .compactMap { $0 as? UIWindowScene }
                .flatMap { $0.windows }
                .first { $0.isKeyWindow }
        }
        var top = window?.rootViewController
        while let presented = top?.presentedViewController, !presented.isBeingDismissed {
            top = presented
        }
        return top
    }

    @objc
    static func requiresMainQueueSetup() -> Bool {
        return true
    }
}
