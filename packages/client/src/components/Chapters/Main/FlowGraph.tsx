import React, { useRef, useState } from 'react';

import { AnimatedGears } from '@/components/ui/AnimatedGears';
import { AnimatedPath, AnimatedPathProps } from '@/components/ui/AnimatedPath';
import { SvgIcon, SvgIconProps } from '@/components/ui/SvgIcon';

import classes from './FlowGraph.module.scss';

const pathProps1: AnimatedPathProps = {
    d: '',
    lineColor:"#30497b",
    lineWidth: 1,
    animatedColor: "#3865bf",
    animatedWidth: 4,
    dashLength: 10,
    gapLength: 15,
    duration: 1,
    animationType: "dash",
    glow: true,
    glowIntensity: 6,
    glowRadius: 6,
    style: {height: 30, position: "absolute"}
}
const pathProps2: AnimatedPathProps = {
    d: 'M 0 25 h 80 ',
    lineColor:"#d6d6d6",
    lineWidth: 1,
    animatedColor: "#f08247",
    animatedWidth: 6,
    dashLength: 1,
    gapLength: 15,
    duration: 2,
    animationType: "dash",
    glow: true,
    glowIntensity: 2,
    style: {width: 80, height: 50, left: "-63px", top: "-12px"}
}
const pathProps3: AnimatedPathProps = {
    d: 'M 0 25 h 80 ',
    lineColor:"#d6d6d6",
    lineWidth: 1,
    animatedColor: "#f0d447",
    animatedWidth: 5,
    dashLength: 1,
    gapLength: 10,
    duration: 2,
    animationType: "dash",
    direction: "reverse",
    glow: true,
    glowIntensity: 2,
    style: {width: 80, height: 50, left: "-63px", top: "-2px"}
}
const svgHeadProps: SvgIconProps = {
    iconName: 'head', 
    width: 35, 
    color: '#d3d7ef',
    stroke: 'black',
    strokeWidth: 10
}

const FlowGraph: React.FC = () => {
    const [isFrontSideVisible, setIsFrontSideVisible] = useState(true)
    const [isBackSideVisible, setIsBackSideVisible] = useState(false)
    const [currentSide, setCurrentSide] = useState('front')
    const hideSideTimer = useRef(0) 

    const changeSide = () => {
        if (currentSide === "front") {
            setCurrentSide("back")
            if (!isBackSideVisible) setIsBackSideVisible(true)
            if (hideSideTimer.current) clearTimeout(hideSideTimer.current)
            const timer = window.setTimeout(() => setIsFrontSideVisible(false), 300)
            hideSideTimer.current = timer
        }
        else if (currentSide === "back") {
            setCurrentSide("front")
            if (!isFrontSideVisible) setIsFrontSideVisible(true)
            if (hideSideTimer.current) clearTimeout(hideSideTimer.current)
            const timer = window.setTimeout(() => setIsBackSideVisible(false), 300)
            hideSideTimer.current = timer
        }
    }

  return (
    <div className={classes.graphContainer}>
      {/* каналы источники */}
      <div className={classes.level}>
        <div className={classes.nodesRow}>
          <span className={classes.sourceNode}>channel A</span>
          <span className={classes.sourceNode}>channel B</span>
          <span className={classes.sourceNode}>channel C</span>
        </div>
        <div className={classes.pathContainer}>
            <AnimatedPath 
                {...pathProps1}
                d="M 50 -10 v 25 h 100 v 35"
            />
            <AnimatedPath 
                {...pathProps1}
                d="M 150 -10 v 35 "
            /> 
            <AnimatedPath 
                {...pathProps1}
                d="M 250 -10 v 25 h -100 v 2"
            />            
        </div>

      </div>

      {/* Средний уровень */}
      <div className={classes.level}>
        <div className={classes.centerNode}>
            <span className={classes.appNode} onClick={changeSide} style={{transform: currentSide === "front" ? 'rotateY(0deg)' : 'rotateY(180deg)'}}>
                <div className={`${classes.firstSide}`} style={{visibility: isFrontSideVisible ? 'visible' : 'hidden'}}>
                    <AnimatedGears 
                        mainSize={30} 
                        scaleFactor={0.7} 
                        rotate={30} 
                        left={-37} 
                        top={12} 
                        gearType="type1" 
                        animationType='default'
                        direction='right'
                    />
                    
                    BotFlow                    
                </div>
                <div className={classes.secondSide} style={{display: isBackSideVisible ? 'block' : 'none'}}>
                    <SvgIcon 
                        {...svgHeadProps}
                        left={-74}
                    />
                    <p className={classes.headText} style={{ left: -66, top: 4 }}>AI</p>
                    <AnimatedGears 
                        gearType='type2'
                        animationType="steps"
                        direction='left'
                        mainSize={20}
                        scaleFactor={0.8}
                        rotate={10}
                        left={-65}
                        top={3}
                        zIndex={10}
                    />
                    <AnimatedPath {...pathProps2} />
                    <AnimatedPath {...pathProps3} />
                    <SvgIcon 
                        {...svgHeadProps}
                    />
                    <p className={classes.headText} style={{ left: 8, top: 4 }}>AI</p>
                    <AnimatedGears 
                        gearType='type2'
                        animationType="hesitate"
                        direction='left'
                        mainSize={20}
                        scaleFactor={0.8}
                        rotate={200}
                        left={25}
                        top={5}
                        zIndex={10}
                    />
                </div>
            </span>
        </div>
        <div className={classes.pathContainer}>
            <AnimatedPath 
                {...pathProps1}
                d="M 150 15 h 100 v 40"
                animatedColor="#388071"
                lineColor="#27564c"
            />
            <AnimatedPath 
                {...pathProps1}
                d="M 150 -10 v 50"
                animatedColor="#388071"
                lineColor="#27564c"
            />
            
            <AnimatedPath 
                {...pathProps1}
                d="M 150 15 h -100 v 40"
                animatedColor="#388071"
                lineColor="#27564c"
            /> 
         
        </div>
      </div>

      {/* целевые каналы */}
      <div className={classes.level}>
        <div className={classes.nodesRow}>
          <span className={classes.targetNode}>channel 1</span>
          <span className={classes.targetNode}>channel 2</span>
          <span className={classes.targetNode}>channel 3</span>
        </div>
      </div>
    </div>
  );
};

export default FlowGraph;