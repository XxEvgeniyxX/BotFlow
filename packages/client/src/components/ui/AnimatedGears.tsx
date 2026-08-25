import classes from "./_AnimatedGears.module.scss"



type Props = {
    gearType?: "type1" | "type2" | "type3",
    rotate?: number,
    animationType?:  "default" | "steps" | "elastic" | "pulse" | "hesitate" | "windup" | "vibrate" | "none"
    duration?: string,
    mainSize?: number,
    direction?: "right" | "left"
    scaleFactor?: number,
    left?: number,
    top?: number,
    zIndex?: number,
}
const gearTypes = {
    type1: "M1.405 -6.95c-.413-1.4-2.397-1.4-2.81 0l-.1.34a1.464 1.464 0 0 1-2.105.872l-.31-.17c-1.283-.698-2.686.705-1.987 1.987l.169.311c.446.82.023 1.841-.872 2.105l-.34.1c-1.4.413-1.4 2.397 0 2.81l.34.1a1.464 1.464 0 0 1 .872 2.105l-.17.31c-.698 1.283.705 2.686 1.987 1.987l.311-.169a1.464 1.464 0 0 1 2.105.872l.1.34c.413 1.4 2.397 1.4 2.81 0l.1-.34a1.464 1.464 0 0 1 2.105-.872l.31.17c1.283.698 2.686-.705 1.987-1.987l-.169-.311a1.464 1.464 0 0 1 .872-2.105l.34-.1c1.4-.413 1.4-2.397 0-2.81l-.34-.1a1.464 1.464 0 0 1-.872-2.105l.17-.31c.698-1.283-.705-2.686-1.987-1.987l-.311.169a1.464 1.464 0 0 1-2.105-.872l-.1-.34zM0 2.93a2.929 2.929 0 1 1 0-5.86 2.929 2.929 0 0 1 0 5.858z",
    type2: "M9.093 -6.75 l-2.125 2.156 c0.563 0.875 0.969 1.875 1.156 2.938 h3.094 v3.313 h-3.094 c-0.188 1.063-0.594 2.031-1.156 2.906 l2.125 2.188-2.344 2.344-2.156-2.156 c-0.875 0.563-1.844 1-2.906 1.188 v3.063 h-3.344 v-3.063 c-1.063-0.188-2.031-0.625-2.906-1.188 l-2.188 2.156-2.313-2.344 2.125-2.188 c-0.563-0.875-1-1.844-1.188-2.906 h-3.063 v-3.313 h3.063 c0.188-1.063 0.625-2.063 1.188-2.938 l-2.125-2.156 2.313-2.344 2.188 2.156 c0.875-0.563 1.844-1 2.906-1.188 v-3.094 h3.344 v3.094 c1.063 0.188 2.031 0.625 2.906 1.188 l2.156-2.156 z M0 4.625 c2.563 0 4.656-2.063 4.656-4.625 s-2.094-4.656-4.656-4.656-4.594 2.094-4.594 4.656 2.031 4.625 4.594 4.625 z",
    type3: "M 0 22.8281 C 0.6094 22.8281 1.1719 22.7578 1.8047 22.7110 L 3.1641 25.2891 C 3.4219 25.8047 3.9375 26.0859 4.5704 25.9922 C 5.1563 25.8750 5.5782 25.4532 5.6485 24.8203 L 6.0704 21.9844 C 7.2188 21.6797 8.3672 21.2344 9.4922 20.7422 L 11.6016 22.6406 C 12.0469 23.0625 12.6094 23.1563 13.1953 22.8281 C 13.7110 22.5469 13.9219 21.9844 13.8047 21.3750 L 13.2188 18.5625 C 14.1797 17.8828 15.1407 17.1094 16.0078 16.2422 L 18.6328 17.3438 C 19.2189 17.5781 19.7579 17.4610 20.2034 16.9219 C 20.6018 16.5000 20.6483 15.8906 20.3205 15.3750 L 18.7970 12.9375 C 19.5002 11.9532 20.0627 10.8984 20.6018 9.7735 L 23.4611 9.9141 C 24.0703 9.9375 24.5858 9.6094 24.7970 9.0235 C 24.9842 8.4375 24.7970 7.8750 24.3045 7.5 L 22.0783 5.7188 C 22.3831 4.5937 22.6173 3.3750 22.7109 2.1094 L 25.4296 1.2657 C 26.0157 1.0547 26.3906 0.6094 26.3906 -0.0234 C 26.3906 -0.6328 26.0157 -1.0781 25.4296 -1.2890 L 22.7109 -2.1563 C 22.6173 -3.4219 22.3831 -4.5937 22.0783 -5.7422 L 24.3045 -7.5468 C 24.7970 -7.8984 24.9842 -8.4375 24.7970 -9.0234 C 24.5858 -9.6094 24.0703 -9.9375 23.4611 -9.9141 L 20.6018 -9.7968 C 20.0627 -10.9219 19.5002 -11.9765 18.7970 -12.9609 L 20.3205 -15.3984 C 20.6483 -15.8906 20.6018 -16.5000 20.2034 -16.9219 C 19.7579 -17.4609 19.2189 -17.6016 18.6328 -17.3437 L 16.0078 -16.2890 C 15.1407 -17.1094 14.1797 -17.9063 13.2188 -18.5859 L 13.8047 -21.3750 C 13.9219 -22.0078 13.7110 -22.5703 13.1953 -22.8516 C 12.6094 -23.1563 12.0469 -23.1094 11.6016 -22.6406 L 9.4922 -20.7890 C 8.3672 -21.2812 7.2188 -21.6797 6.0704 -22.0078 L 5.6485 -24.8437 C 5.5782 -25.4531 5.1563 -25.8984 4.5704 -25.9922 C 3.9375 -26.0859 3.4219 -25.8281 3.1641 -25.3125 L 1.8047 -22.7343 C 1.1719 -22.7812 0.6094 -22.8281 0 -22.8281 C -0.6328 -22.8281 -1.1953 -22.7812 -1.8515 -22.7343 L -3.1874 -25.3125 C -3.4453 -25.8281 -3.9609 -26.0859 -4.6171 -25.9922 C -5.2031 -25.8984 -5.6015 -25.4531 -5.6953 -24.8437 L -6.0937 -22.0312 C -7.2656 -21.6797 -8.4140 -21.2812 -9.5156 -20.7890 L -11.6249 -22.6406 C -12.0937 -23.1094 -12.6562 -23.1563 -13.2187 -22.8516 C -13.7343 -22.5703 -13.9453 -22.0078 -13.8281 -21.3750 L -13.2422 -18.5859 C -14.2265 -17.9063 -15.1874 -17.1094 -16.0547 -16.2890 L -18.6562 -17.3437 C -19.2422 -17.6016 -19.8047 -17.4609 -20.2500 -16.9219 C -20.6249 -16.5000 -20.6718 -15.8906 -20.3671 -15.4219 L -18.8203 -12.9609 C -19.5234 -11.9765 -20.0859 -10.9219 -20.6249 -9.7968 L -23.5078 -9.9141 C -24.1171 -9.9375 -24.6328 -9.6094 -24.8203 -9.0234 C -25.0078 -8.4375 -24.8437 -7.8984 -24.3515 -7.5468 L -22.1015 -5.7422 C -22.4062 -4.5937 -22.6640 -3.4219 -22.7343 -2.1563 L -25.4531 -1.2890 C -26.0625 -1.1016 -26.3906 -0.6563 -26.3906 -0.0234 C -26.3906 0.6094 -26.0625 1.0547 -25.4531 1.2657 L -22.7343 2.1328 C -22.6640 3.3750 -22.4062 4.5937 -22.1015 5.7188 L -24.3515 7.5 C -24.8437 7.8750 -25.0078 8.4375 -24.8203 9.0235 C -24.6328 9.6094 -24.1171 9.9375 -23.5078 9.9141 L -20.6249 9.7735 C -20.0859 10.8984 -19.5234 11.9532 -18.8437 12.9375 L -20.3437 15.3750 C -20.6953 15.8906 -20.6484 16.5000 -20.2500 16.9219 C -19.8047 17.4610 -19.2422 17.5781 -18.6562 17.3438 L -16.0547 16.2422 C -15.1874 17.1094 -14.2265 17.8828 -13.2422 18.5625 L -13.8281 21.3750 C -13.9453 21.9844 -13.7343 22.5469 -13.2187 22.8281 C -12.6328 23.1563 -12.0703 23.0625 -11.6249 22.6406 L -9.5390 20.7422 C -8.4140 21.2344 -7.2656 21.6797 -6.0937 21.9844 L -5.6953 24.8203 C -5.6015 25.4532 -5.2031 25.8750 -4.6171 25.9922 C -3.9609 26.0859 -3.4453 25.8047 -3.1874 25.2891 L -1.8515 22.7110 C -1.2187 22.7578 -0.6328 22.8281 0 22.8281 Z M 5.8829 -1.5 C 4.7813 -4.4531 2.6251 -6.0703 -0.0703 -6.0703 C -0.4687 -6.0703 -0.9374 -6.0234 -1.6874 -5.8594 L -8.4140 -17.3437 C -5.9062 -18.5859 -3.0469 -19.2656 0 -19.2656 C 10.2188 -19.2656 18.2344 -11.5078 18.9611 -1.5 Z M -19.0312 0 C -19.0312 -6.5156 -15.9609 -12.2578 -11.1093 -15.7265 L -4.3359 -4.1719 C -5.6015 -2.8594 -6.1874 -1.4297 -6.1874 0.0937 C -6.1874 1.5703 -5.6249 2.9297 -4.3359 4.2891 L -11.2734 15.6328 C -16.0078 12.1406 -19.0312 6.4688 -19.0312 0 Z M -2.8828 0.0703 C -2.8828 -1.5234 -1.5234 -2.7656 -0.0234 -2.7656 C 1.5704 -2.7656 2.8829 -1.5234 2.8829 0.0703 C 2.8829 1.6406 1.5704 2.9297 -0.0234 2.9297 C -1.5234 2.9297 -2.8828 1.6406 -2.8828 0.0703 Z M 0 19.2656 C -3.1171 19.2656 -6.0234 18.5391 -8.5781 17.2735 L -1.6874 6 C -0.9609 6.1875 -0.4687 6.2344 -0.0703 6.2344 C 2.6485 6.2344 4.8047 4.5703 5.8829 1.5469 L 18.9611 1.5469 C 18.2109 11.5078 10.1953 19.2656 0 19.2656 Z"
}

export const AnimatedGears = ({
    gearType = "type1", 
    animationType = "none", 
    direction = "right",
    duration, 
    mainSize = 24,
    scaleFactor = 0.6,
    rotate = 0,
    left,
    top,
    zIndex = 10,
}: Props) => {
    const animationTypesProps = {
        none: {},
        default: {
            animationName: classes.spin1,
            animationDuration: duration || "8s",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite"
        },
        steps: {
            animationName: classes.spin2,
            animationDuration: duration || "18s",
            animationTimingFunction: "cubic-bezier(0.5, 0.5, 0.28, 1.7)",
            animationIterationCount: "infinite"
        },
        elastic: {
            animationName: classes.spin3,
            animationDuration: duration || "6s",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite"
        },
        pulse: {
            animationName: classes.spin4,
            animationDuration: duration || "4s",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite"
        },
        hesitate: {
            animationName: classes.spin5,
            animationDuration: duration || "8s",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite"
        },
        windup: {
            animationName: classes.spin6,
            animationDuration: duration || "5s",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite"
        },
        vibrate: {
            animationName: classes.spin7,
            animationDuration: duration || "3s",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite"
        }
        };
    const gearTypeSettings = {
        type1: {
            startRotation: 22.5 + rotate,
            distanceFactor: 0.45,
            viewBox: '-8 -8 16 16'
        },
        type2: {
            startRotation: 22.5 + rotate,
            distanceFactor: 0.45,
            viewBox: '-11.2 -11.2 22.4 22.4'
        },
        type3: {
            startRotation: 10 + rotate,
            distanceFactor: 0.55,
            viewBox: '-26 -26 52 52'
        }
    }

    const distance = gearTypeSettings[gearType].distanceFactor * (mainSize / 2 + mainSize * scaleFactor / 2)
    const gearSmallHeight = mainSize * scaleFactor

    return (
        <div className={classes.gearsContainer} style={{left, top, zIndex}}>
            <svg 
                fill="blue" 
                viewBox={gearTypeSettings[gearType].viewBox} 
                className={classes.GearBig}
                style={{height: mainSize, transform: `translate(-50%, -50%) scale${direction === "right" ? "(1, 1)" : "(-1, 1)"}`}}
            >
                <path 
                    d={gearTypes[gearType]}
                    fill="#e4e4e4" 
                    className={classes.spinningGearBig} 
                    style={{...animationTypesProps[animationType]}}
                />
            </svg>
            <div style={{position: "absolute", rotate: `${rotate}deg`}}>
                <svg 
                    fill="blue" 
                    viewBox={gearTypeSettings[gearType].viewBox} 
                    height={gearSmallHeight} 
                    className={classes.GearSmall}
                    style={{transform: `translate(${distance}px, -${gearSmallHeight / 2}px)`}}
                >
                    <g style={{
                        transform: `rotate(${gearTypeSettings[gearType].startRotation}deg) scale${direction === "right" ? "(-1, 1)" : "(1, 1)"}`}}>
                        <path 
                            d={gearTypes[gearType]}
                            fill="#e4e4e4" 
                            className={classes.spinningGearBig} 
                            style={{...animationTypesProps[animationType]}}
                        />                     
                    </g>
                </svg>                   
            </div>            
     
        </div>

    )
}