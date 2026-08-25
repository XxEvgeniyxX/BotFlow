import { ReactNode } from "react";

import { SvgIcon } from "../ui/SvgIcon";

import classes from "./_ModalMedia.module.scss";
import { ModalWrapper } from "./ModalWrapper";

interface Props {
    type: "photo" | "video"
    photoUrl?: string
    photoAlt?: string
    videoUrlScript?: string
    videoUrlIframe?: string
    aspectRatio?: number | string
    mediaCaptionString?: string
    mediaCaptionElement?: ReactNode
    onClose: (...args: any[]) => void
}
export const ModalMedia = ({
    type,
    photoUrl,
    photoAlt,
    videoUrlScript,
    videoUrlIframe,
    aspectRatio,
    mediaCaptionString,
    mediaCaptionElement,
    onClose
}: Props) => {

    const renderScreenPalVideo = () => {
        return (
            <div className={classes.wrapper}>
                <div 
                    className={classes.video}
                    data-id="cOj2XgnvgMN" 
                    data-aspect-ratio={aspectRatio} 
                    data-padding-top="56.250000%" 
                    style={{position: 'relative'}}
                >
                    <script src={videoUrlScript}>
                    </script>
                    <iframe 
                        style={{position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0}}
                        src={videoUrlIframe} 
                        allow="fullscreen *;"
                    ></iframe>
                </div>                
            </div>

        )
    }
    const renderDefaultIMG = () => {
        return (
            <div className={classes.defaultImg}>
                <img 
                    src={photoUrl} 
                    alt={photoAlt || mediaCaptionString || "default IMG"} 
                />
            </div>
        )
    }
    const renderMediaCaption = () => {
        return (
            <div className={classes.videoCaption}>
                {mediaCaptionElement || <p style={{fontSize: 20}}>{mediaCaptionString}</p>}
            </div>
        )
    }

    const renderMedia = () => {
        if (type === "video") return renderScreenPalVideo()
        if (type === "photo") return renderDefaultIMG()
    }
    const renderCaption = () => {
        if (mediaCaptionElement || mediaCaptionString) return renderMediaCaption()
    } 

  return (
    <ModalWrapper className={classes.window} styles={{aspectRatio}}>
        {renderMedia()}
        {renderCaption()}
        <button className={classes.closeButton} onClick={onClose}>
            <SvgIcon iconName="cross" width={30} strokeWidth={0.1} stroke="black" strokeLinecap="round"/>
        </button>
    </ModalWrapper>
  );
};
