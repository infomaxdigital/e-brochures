
    /* Plugins */

    (function (window, doc) {
        var m = Math,
            dummyStyle = doc.createElement('div').style,
            vendor = (function () {
                var vendors = 't,webkitT,MozT,msT,OT'.split(','),
                    t,
                    i = 0,
                    l = vendors.length;

                for (; i < l; i++) {
                    t = vendors[i] + 'ransform';
                    if (t in dummyStyle) {
                        return vendors[i].substr(0, vendors[i].length - 1);
                    }
                }

                return false;
            })(),
            cssVendor = vendor ? '-' + vendor.toLowerCase() + '-' : '',

    // Style properties
            transform = prefixStyle('transform'),
            transitionProperty = prefixStyle('transitionProperty'),
            transitionDuration = prefixStyle('transitionDuration'),
            transformOrigin = prefixStyle('transformOrigin'),
            transitionTimingFunction = prefixStyle('transitionTimingFunction'),
            transitionDelay = prefixStyle('transitionDelay'),

    // Browser capabilities
            isAndroid = (/android/gi).test(navigator.appVersion),
            isIDevice = (/iphone|ipad/gi).test(navigator.appVersion),
            isTouchPad = (/hp-tablet/gi).test(navigator.appVersion),

            has3d = prefixStyle('perspective') in dummyStyle,
            hasTouch = 'ontouchstart' in window && !isTouchPad,
            hasTransform = vendor !== false,
            hasTransitionEnd = prefixStyle('transition') in dummyStyle,

            RESIZE_EV = 'onorientationchange' in window ? 'orientationchange' : 'resize',
            START_EV = hasTouch ? 'touchstart' : 'mousedown',
            MOVE_EV = hasTouch ? 'touchmove' : 'mousemove',
            END_EV = hasTouch ? 'touchend' : 'mouseup',
            CANCEL_EV = hasTouch ? 'touchcancel' : 'mouseup',
            TRNEND_EV = (function () {
                if (vendor === false) return false;

                var transitionEnd = {
                    '':'transitionend',
                    'webkit':'webkitTransitionEnd',
                    'Moz':'transitionend',
                    'O':'otransitionend',
                    'ms':'MSTransitionEnd'
                };

                return transitionEnd[vendor];
            })(),

            nextFrame = (function () {
                return window.requestAnimationFrame ||
                    window.webkitRequestAnimationFrame ||
                    window.mozRequestAnimationFrame ||
                    window.oRequestAnimationFrame ||
                    window.msRequestAnimationFrame ||
                    function (callback) {
                        return setTimeout(callback, 1);
                    };
            })(),
            cancelFrame = (function () {
                return window.cancelRequestAnimationFrame ||
                    window.webkitCancelAnimationFrame ||
                    window.webkitCancelRequestAnimationFrame ||
                    window.mozCancelRequestAnimationFrame ||
                    window.oCancelRequestAnimationFrame ||
                    window.msCancelRequestAnimationFrame ||
                    clearTimeout;
            })(),

    // Helpers
            translateZ = has3d ? ' translateZ(0)' : '',

    // Constructor
            iScroll = function (el, options) {
                var that = this,
                    i;

                that.wrapper = typeof el == 'object' ? el : doc.getElementById(el);
                that.wrapper.style.overflow = 'hidden';
                that.scroller = that.wrapper.children[0];

                // Default options
                that.options = {
                    hScroll:true,
                    vScroll:true,
                    x:0,
                    y:0,
                    bounce:true,
                    bounceLock:false,
                    momentum:true,
                    lockDirection:true,
                    useTransform:true,
                    useTransition:false,
                    topOffset:0,
                    checkDOMChanges:false, // Experimental
                    handleClick:true,

                    // Scrollbar
                    hScrollbar:true,
                    vScrollbar:true,
                    fixedScrollbar:isAndroid,
                    hideScrollbar:isIDevice,
                    fadeScrollbar:isIDevice && has3d,
                    scrollbarClass:'',

                    // Zoom
                    zoom:false,
                    zoomMin:1,
                    zoomMax:4,
                    doubleTapZoom:2,
                    wheelAction:'scroll',

                    // Snap
                    snap:false,
                    snapThreshold:1,

                    // Events
                    onRefresh:null,
                    onBeforeScrollStart:function (e) {
                        if( ! $(e.target).is('input') ) {
                            e.preventDefault();
                        }
                    },
                    onScrollStart:null,
                    onBeforeScrollMove:null,
                    onScrollMove:null,
                    onBeforeScrollEnd:null,
                    onScrollEnd:null,
                    onTouchEnd:null,
                    onDestroy:null,
                    onZoomStart:null,
                    onZoom:null,
                    onZoomEnd:null,
    //custom
                    keepInCenterH:false,
                    keepInCenterV:false
                };

    // User defined options
                for (i in options) that.options[i] = options[i];

    // Set starting position
                that.x = that.options.x;
                that.y = that.options.y;

    // Normalize options
                that.options.useTransform = hasTransform && that.options.useTransform;
                that.options.hScrollbar = that.options.hScroll && that.options.hScrollbar;
                that.options.vScrollbar = that.options.vScroll && that.options.vScrollbar;
                that.options.zoom = that.options.useTransform && that.options.zoom;
                that.options.useTransition = hasTransitionEnd && that.options.useTransition;
    //custom
                that.keepInCenterH = that.options.keepInCenterH;
                that.keepInCenterV = that.options.keepInCenterV;

    // Helpers FIX ANDROID BUG!
    // translate3d and scale doesn't work together!
    // Ignoring 3d ONLY WHEN YOU SET that.options.zoom
                if (that.options.zoom && isAndroid) {
                    translateZ = '';
                }

    // Set some default styles
                that.scroller.style[transitionProperty] = that.options.useTransform ? cssVendor + 'transform' : 'top left';
                that.scroller.style[transitionDuration] = '0';
                that.scroller.style[transformOrigin] = '0 0';
                if (that.options.useTransition) that.scroller.style[transitionTimingFunction] = 'cubic-bezier(0.33,0.66,0.66,1)';

                if (that.options.useTransform) that.scroller.style[transform] = 'translate(' + that.x + 'px,' + that.y + 'px)' + translateZ;
                else that.scroller.style.cssText += ';position:absolute;top:' + that.y + 'px;left:' + that.x + 'px';

                if (that.options.useTransition) that.options.fixedScrollbar = true;

                that.refresh();

                that._bind(RESIZE_EV, window);
                that._bind(START_EV);
                if (!hasTouch) {
                    if (that.options.wheelAction != 'none') {
                        that._bind('DOMMouseScroll');
                        that._bind('mousewheel');
                    }
                }

                if (that.options.checkDOMChanges) that.checkDOMTime = setInterval(function () {
                    that._checkDOMChanges();
                }, 500);
            };

    // Prototype
        iScroll.prototype = {
            enabled:true,
            x:0,
            y:0,
            steps:[],
            scale:1,
            currPageX:0, currPageY:0,
            pagesX:[], pagesY:[],
            aniTime:null,
            wheelZoomCount:0,

            handleEvent:function (e) {
                var that = this;
                switch (e.type) {
                    case START_EV:
                        //if (!hasTouch && e.button !== 0) return;
                        //that._start(e);
    //                    console.log('mouse down, x,y = ');
    //                    console.log(that.x, that.y);
                        break;
                    case MOVE_EV:
                        that._move(e);
                        break;
                    case END_EV:
                    case CANCEL_EV:
                        that._end(e);
                        break;
                    case RESIZE_EV:
                        that._resize();
                        break;
                    case 'DOMMouseScroll':
                    case 'mousewheel':
                        that._wheel(e);
                        break;
                    case TRNEND_EV:
                        that._transitionEnd(e);
                        break;
                }
            },

            _checkDOMChanges:function () {
                if (this.moved || this.zoomed || this.animating ||
                    (this.scrollerW == this.scroller.offsetWidth * this.scale && this.scrollerH == this.scroller.offsetHeight * this.scale)) return;

                this.refresh();
            },

            _scrollbar:function (dir) {
                var that = this,
                    bar;

                if (!that[dir + 'Scrollbar']) {
                    if (that[dir + 'ScrollbarWrapper']) {
                        if (hasTransform) that[dir + 'ScrollbarIndicator'].style[transform] = '';
                        that[dir + 'ScrollbarWrapper'].parentNode.removeChild(that[dir + 'ScrollbarWrapper']);
                        that[dir + 'ScrollbarWrapper'] = null;
                        that[dir + 'ScrollbarIndicator'] = null;
                    }

                    return;
                }

                if (!that[dir + 'ScrollbarWrapper']) {
                    // Create the scrollbar wrapper
                    bar = doc.createElement('div');

                    if (that.options.scrollbarClass) bar.className = that.options.scrollbarClass + dir.toUpperCase();
                    else bar.style.cssText = 'position:absolute;z-index:100;' + (dir == 'h' ? 'height:7px;bottom:1px;left:2px;right:' + (that.vScrollbar ? '7' : '2') + 'px' : 'width:7px;bottom:' + (that.hScrollbar ? '7' : '2') + 'px;top:2px;right:1px');

                    bar.style.cssText += ';pointer-events:none;' + cssVendor + 'transition-property:opacity;' + cssVendor + 'transition-duration:' + (that.options.fadeScrollbar ? '350ms' : '0') + ';overflow:hidden;opacity:' + (that.options.hideScrollbar ? '0' : '1');

                    that.wrapper.appendChild(bar);
                    that[dir + 'ScrollbarWrapper'] = bar;

                    // Create the scrollbar indicator
                    bar = doc.createElement('div');
                    if (!that.options.scrollbarClass) {
                        bar.style.cssText = 'position:absolute;z-index:100;background:rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.9);' + cssVendor + 'background-clip:padding-box;' + cssVendor + 'box-sizing:border-box;' + (dir == 'h' ? 'height:100%' : 'width:100%') + ';' + cssVendor + 'border-radius:3px;border-radius:3px';
                    }
                    bar.style.cssText += ';pointer-events:none;' + cssVendor + 'transition-property:' + cssVendor + 'transform;' + cssVendor + 'transition-timing-function:cubic-bezier(0.33,0.66,0.66,1);' + cssVendor + 'transition-duration:0;' + cssVendor + 'transform: translate(0,0)' + translateZ;
                    if (that.options.useTransition) bar.style.cssText += ';' + cssVendor + 'transition-timing-function:cubic-bezier(0.33,0.66,0.66,1)';

                    that[dir + 'ScrollbarWrapper'].appendChild(bar);
                    that[dir + 'ScrollbarIndicator'] = bar;
                }

                if (dir == 'h') {
                    that.hScrollbarSize = that.hScrollbarWrapper.clientWidth;
                    that.hScrollbarIndicatorSize = m.max(m.round(that.hScrollbarSize * that.hScrollbarSize / that.scrollerW), 8);
                    that.hScrollbarIndicator.style.width = that.hScrollbarIndicatorSize + 'px';
                    that.hScrollbarMaxScroll = that.hScrollbarSize - that.hScrollbarIndicatorSize;
                    that.hScrollbarProp = that.hScrollbarMaxScroll / that.maxScrollX;
                } else {
                    that.vScrollbarSize = that.vScrollbarWrapper.clientHeight;
                    that.vScrollbarIndicatorSize = m.max(m.round(that.vScrollbarSize * that.vScrollbarSize / that.scrollerH), 8);
                    that.vScrollbarIndicator.style.height = that.vScrollbarIndicatorSize + 'px';
                    that.vScrollbarMaxScroll = that.vScrollbarSize - that.vScrollbarIndicatorSize;
                    that.vScrollbarProp = that.vScrollbarMaxScroll / that.maxScrollY;
                }

    // Reset position
                that._scrollbarPos(dir, true);
            },

            _resize:function () {
                var that = this;
                setTimeout(function () {
                    that.refresh();
                }, isAndroid ? 200 : 0);
            },

            _pos:function (x, y) {
                if (this.zoomed) return;
                //custom - we need to center the scroller if there is no scrollbars
    //                if(!this.keepInCenterH)
    //                    x = this.hScroll ? x : 0;
    //                if(!this.keepInCenterV)
    //                    y = this.vScroll ? y : 0;

    //            console.log('_pos('+x+','+y+')');
                //custom - stay in center if scroller is smaller than wrapper
                if(this.scrollerW <this.wrapperW && this.keepInCenterH){
                    x = (this.wrapperW - this.scrollerW)/2;
                    this.moved = false;
                }
                if(this.scrollerH <this.wrapperH && this.keepInCenterV){
                    y = (this.wrapperH - this.scrollerH)/2;
                    this.moved = false;
                }
                x = m.round(x);
                y = m.round(y);
                if (this.options.useTransform) {
                    this.scroller.style[transform] = 'translate(' + x + 'px,' + y + 'px) scale(' + this.scale + ')' + translateZ;
                } else {
                    this.scroller.style.left = x + 'px';
                    this.scroller.style.top = y + 'px';
                }

                this.x = x;
                this.y = y;

                this._scrollbarPos('h');
                this._scrollbarPos('v');
            },

            _scrollbarPos:function (dir, hidden) {
                var that = this,
                    pos = dir == 'h' ? that.x : that.y,
                    size;

                if (!that[dir + 'Scrollbar']) return;

                pos = that[dir + 'ScrollbarProp'] * pos;

                if (pos < 0) {
                    if (!that.options.fixedScrollbar) {
                        size = that[dir + 'ScrollbarIndicatorSize'] + m.round(pos * 3);
                        if (size < 8) size = 8;
                        that[dir + 'ScrollbarIndicator'].style[dir == 'h' ? 'width' : 'height'] = size + 'px';
                    }
                    pos = 0;
                } else if (pos > that[dir + 'ScrollbarMaxScroll']) {
                    if (!that.options.fixedScrollbar) {
                        size = that[dir + 'ScrollbarIndicatorSize'] - m.round((pos - that[dir + 'ScrollbarMaxScroll']) * 3);
                        if (size < 8) size = 8;
                        that[dir + 'ScrollbarIndicator'].style[dir == 'h' ? 'width' : 'height'] = size + 'px';
                        pos = that[dir + 'ScrollbarMaxScroll'] + (that[dir + 'ScrollbarIndicatorSize'] - size);
                    } else {
                        pos = that[dir + 'ScrollbarMaxScroll'];
                    }
                }

                that[dir + 'ScrollbarWrapper'].style[transitionDelay] = '0';
                that[dir + 'ScrollbarWrapper'].style.opacity = hidden && that.options.hideScrollbar ? '0' : '1';
                that[dir + 'ScrollbarIndicator'].style[transform] = 'translate(' + (dir == 'h' ? pos + 'px,0)' : '0,' + pos + 'px)') + translateZ;
            },

            _start:function (e) {
                var that = this,
                    point = hasTouch ? e.touches[0] : e,
                    matrix, x, y,
                    c1, c2;

                if (!that.enabled) return;

                if (that.options.onBeforeScrollStart) that.options.onBeforeScrollStart.call(that, e);

                if (that.options.useTransition || that.options.zoom) that._transitionTime(0);

                that.moved = false;
                that.animating = false;
                that.zoomed = false;
                that.distX = 0;
                that.distY = 0;
                that.absDistX = 0;
                that.absDistY = 0;
                that.dirX = 0;
                that.dirY = 0;

                // Gesture start
                if (that.options.zoom && hasTouch && e.touches.length > 1) {
                    c1 = m.abs(e.touches[0].pageX - e.touches[1].pageX);
                    c2 = m.abs(e.touches[0].pageY - e.touches[1].pageY);
                    that.touchesDistStart = m.sqrt(c1 * c1 + c2 * c2);

                    that.originX = m.abs(e.touches[0].pageX + e.touches[1].pageX - that.wrapperOffsetLeft * 2) / 2 - that.x;
                    that.originY = m.abs(e.touches[0].pageY + e.touches[1].pageY - that.wrapperOffsetTop * 2) / 2 - that.y;

                    if (that.options.onZoomStart) that.options.onZoomStart.call(that, e);
                }

                if (that.options.momentum) {
                    if (that.options.useTransform) {
                        // Very lame general purpose alternative to CSSMatrix
                        matrix = getComputedStyle(that.scroller, null)[transform].replace(/[^0-9\-.,]/g, '').split(',');
                        x = +(matrix[12] || matrix[4]);
                        y = +(matrix[13] || matrix[5]);
                    } else {
                        x = +getComputedStyle(that.scroller, null).left.replace(/[^0-9-]/g, '');
                        y = +getComputedStyle(that.scroller, null).top.replace(/[^0-9-]/g, '');
                    }

                    if (x != that.x || y != that.y) {
                        if (that.options.useTransition) that._unbind(TRNEND_EV);
                        else cancelFrame(that.aniTime);
                        that.steps = [];
                        that._pos(x, y);
                        if (that.options.onScrollEnd) that.options.onScrollEnd.call(that);
                    }
                }

                that.absStartX = that.x;    // Needed by snap threshold
                that.absStartY = that.y;

                that.startX = that.x;
                that.startY = that.y;
                that.pointX = point.pageX;
                that.pointY = point.pageY;

                that.startTime = e.timeStamp || Date.now();

                if (that.options.onScrollStart) that.options.onScrollStart.call(that, e);

                that._bind(MOVE_EV, window);
                that._bind(END_EV, window);
                that._bind(CANCEL_EV, window);
            },

            _move:function (e) {
                var that = this,
                    point = hasTouch ? e.touches[0] : e,
                    deltaX = point.pageX - that.pointX,
                    deltaY = point.pageY - that.pointY,
                    newX = that.x + deltaX,
                    newY = that.y + deltaY,
                    c1, c2, scale,
                    timestamp = e.timeStamp || Date.now();

                if (that.options.onBeforeScrollMove) that.options.onBeforeScrollMove.call(that, e);

                // Zoom
                if (that.options.zoom && hasTouch && e.touches.length > 1) {
                    c1 = m.abs(e.touches[0].pageX - e.touches[1].pageX);
                    c2 = m.abs(e.touches[0].pageY - e.touches[1].pageY);
                    that.touchesDist = m.sqrt(c1 * c1 + c2 * c2);

                    that.zoomed = true;

                    scale = 1 / that.touchesDistStart * that.touchesDist * this.scale;

                    if (scale < that.options.zoomMin) scale = 0.5 * that.options.zoomMin * Math.pow(2.0, scale / that.options.zoomMin);
                    else if (scale > that.options.zoomMax) scale = 2.0 * that.options.zoomMax * Math.pow(0.5, that.options.zoomMax / scale);

                    that.lastScale = scale / this.scale;

                    newX = this.originX - this.originX * that.lastScale + this.x,
                        newY = this.originY - this.originY * that.lastScale + this.y;

                    this.scroller.style[transform] = 'translate(' + newX + 'px,' + newY + 'px) scale(' + scale + ')' + translateZ;

                    if (that.options.onZoom) that.options.onZoom.call(that, e);
                    return;
                }

                that.pointX = point.pageX;
                that.pointY = point.pageY;

    // Slow down if outside of the boundaries
                if (newX > 0 || newX < that.maxScrollX) {
                    newX = that.options.bounce ? that.x + (deltaX / 2) : newX >= 0 || that.maxScrollX >= 0 ? 0 : that.maxScrollX;
                }
                if (newY > that.minScrollY || newY < that.maxScrollY) {
                    newY = that.options.bounce ? that.y + (deltaY / 2) : newY >= that.minScrollY || that.maxScrollY >= 0 ? that.minScrollY : that.maxScrollY;
                }

                that.distX += deltaX;
                that.distY += deltaY;
                that.absDistX = m.abs(that.distX);
                that.absDistY = m.abs(that.distY);

                if (that.absDistX < 6 && that.absDistY < 6) {
                    return;
                }


                // Lock direction
                if (that.options.lockDirection) {
                    if (that.absDistX > that.absDistY + 5) {
                        newY = that.y;
                        deltaY = 0;
                    } else if (that.absDistY > that.absDistX + 5) {
                        newX = that.x;
                        deltaX = 0;
                    }
                }

                that.moved = true;
                that._pos(newX, newY);
                that.dirX = deltaX > 0 ? -1 : deltaX < 0 ? 1 : 0;
                that.dirY = deltaY > 0 ? -1 : deltaY < 0 ? 1 : 0;

                if (timestamp - that.startTime > 300) {
                    that.startTime = timestamp;
                    that.startX = that.x;
                    that.startY = that.y;
                }

                if (that.options.onScrollMove) that.options.onScrollMove.call(that, e);
            },

            _end:function (e) {
                if (hasTouch && e.touches.length !== 0) return;

                var that = this,
                    point = hasTouch ? e.changedTouches[0] : e,
                    target, ev,
                    momentumX = { dist:0, time:0 },
                    momentumY = { dist:0, time:0 },
                    duration = (e.timeStamp || Date.now()) - that.startTime,
                    newPosX = that.x,
                    newPosY = that.y,
                    distX, distY,
                    newDuration,
                    snap,
                    scale;

                that._unbind(MOVE_EV, window);
                that._unbind(END_EV, window);
                that._unbind(CANCEL_EV, window);

                if (that.options.onBeforeScrollEnd) that.options.onBeforeScrollEnd.call(that, e);

                if (that.zoomed) {
                    scale = that.scale * that.lastScale;
                    scale = Math.max(that.options.zoomMin, scale);
                    scale = Math.min(that.options.zoomMax, scale);
                    that.lastScale = scale / that.scale;
                    that.scale = scale;

                    that.x = that.originX - that.originX * that.lastScale + that.x;
                    that.y = that.originY - that.originY * that.lastScale + that.y;

                    that.scroller.style[transitionDuration] = '200ms';
                    that.scroller.style[transform] = 'translate(' + that.x + 'px,' + that.y + 'px) scale(' + that.scale + ')' + translateZ;

                    that.zoomed = false;
                    that.refresh();

                    if (that.options.onZoomEnd) that.options.onZoomEnd.call(that, e, scale);
                    return;
                }

                if (!that.moved) {
                    //custom - double click and double tap
                    if (true) {
    //                    if (hasTouch) {
                        if (that.doubleTapTimer && that.options.zoom) {
                            // Double tapped
                            clearTimeout(that.doubleTapTimer);
                            that.doubleTapTimer = null;

                            if (that.options.onZoomStart) that.options.onZoomStart.call(that, e);
    //                            that.zoom(that.pointX, that.pointY, that.scale == 1 ? that.options.doubleTapZoom : 1);
                            //custom    - double tap zoom disabled
    //                        that.zoom(that.pointX, that.pointY, that.scale < that.options.zoomMin * that.options.doubleTapZoom ? that.options.zoomMin * that.options.doubleTapZoom : that.options.zoomMin);
                            if (that.options.onZoomEnd) {
                                setTimeout(function () {
                                    that.options.onZoomEnd.call(that, e, scale);
                                }, 200); // 200 is default zoom duration
                            }
                        } else if (this.options.handleClick) {
                            //first tap
                            that.doubleTapTimer = setTimeout(function () {
                                that.doubleTapTimer = null;

                                // Find the last touched element
                                target = point.target;
                                while (target.nodeType != 1) target = target.parentNode;

                                if (target.tagName != 'SELECT' && target.tagName != 'INPUT' && target.tagName != 'TEXTAREA') {
                                    ev = doc.createEvent('MouseEvents');
                                    ev.initMouseEvent('click', true, true, e.view, 1,
                                        point.screenX, point.screenY, point.clientX, point.clientY,
                                        e.ctrlKey, e.altKey, e.shiftKey, e.metaKey,
                                        0, null);
                                    ev._fake = true;
                                    target.dispatchEvent(ev);
                                }

                                //custom - first tap, after timeout
                                if (that.options.onTouchEnd) that.options.onTouchEnd.call(that, e);
                            }, that.options.zoom ? 250 : 0);
                        }
                    }

                    that._resetPos(400);
                    //custom - call only if no double tap
                    //                    if (that.options.onTouchEnd) that.options.onTouchEnd.call(that, e);
                    return;
                }

                if (duration < 300 && that.options.momentum) {
                    momentumX = newPosX ? that._momentum(newPosX - that.startX, duration, -that.x, that.scrollerW - that.wrapperW + that.x, that.options.bounce ? that.wrapperW : 0) : momentumX;
                    momentumY = newPosY ? that._momentum(newPosY - that.startY, duration, -that.y, (that.maxScrollY < 0 ? that.scrollerH - that.wrapperH + that.y - that.minScrollY : 0), that.options.bounce ? that.wrapperH : 0) : momentumY;

                    newPosX = that.x + momentumX.dist;
                    newPosY = that.y + momentumY.dist;

                    if ((that.x > 0 && newPosX > 0) || (that.x < that.maxScrollX && newPosX < that.maxScrollX)) momentumX = { dist:0, time:0 };
                    if ((that.y > that.minScrollY && newPosY > that.minScrollY) || (that.y < that.maxScrollY && newPosY < that.maxScrollY)) momentumY = { dist:0, time:0 };
                }

                if (momentumX.dist || momentumY.dist) {
                    newDuration = m.max(m.max(momentumX.time, momentumY.time), 10);

                    // Do we need to snap?
                    if (that.options.snap) {
                        distX = newPosX - that.absStartX;
                        distY = newPosY - that.absStartY;
                        if (m.abs(distX) < that.options.snapThreshold && m.abs(distY) < that.options.snapThreshold) {
                            that.scrollTo(that.absStartX, that.absStartY, 200);
                        }
                        else {
                            snap = that._snap(newPosX, newPosY);
                            newPosX = snap.x;
                            newPosY = snap.y;
                            newDuration = m.max(snap.time, newDuration);
                        }
                    }

                    that.scrollTo(m.round(newPosX), m.round(newPosY), newDuration);

                    if (that.options.onTouchEnd) that.options.onTouchEnd.call(that, e);
                    return;
                }

                // Do we need to snap?
                if (that.options.snap) {
                    distX = newPosX - that.absStartX;
                    distY = newPosY - that.absStartY;
                    if (m.abs(distX) < that.options.snapThreshold && m.abs(distY) < that.options.snapThreshold) that.scrollTo(that.absStartX, that.absStartY, 200);
                    else {
                        snap = that._snap(that.x, that.y);
                        if (snap.x != that.x || snap.y != that.y) that.scrollTo(snap.x, snap.y, snap.time);
                    }

                    if (that.options.onTouchEnd) that.options.onTouchEnd.call(that, e);
                    return;
                }

                that._resetPos(200);
                if (that.options.onTouchEnd) that.options.onTouchEnd.call(that, e);
            },

            _resetPos:function (time) {
                var that = this;
                //custom : stay in center
                if (that.keepInCenterH && that.scrollerW < that.wrapperW) {
                    resetX = that.x >= 0 ? (that.wrapperW - that.scrollerW) / 2 : that.x < that.maxScrollX ? that.maxScrollX : that.x;
                }
                else
                    resetX = that.x >= 0 ? 0 : that.x < that.maxScrollX ? that.maxScrollX : that.x;

                if (that.keepInCenterV && that.scrollerH < that.wrapperH) {
                    resetY = that.y >= that.minScrollY || that.maxScrollY > 0 ? that.minScrollY : that.y < that.maxScrollY ? that.maxScrollY : that.y;
                    resetY = that.y > 0 ? (that.wrapperH - that.scrollerH) / 2 : resetY;
                }

                else
                    resetY = that.y >= that.minScrollY || that.maxScrollY > 0 ? that.minScrollY : that.y < that.maxScrollY ? that.maxScrollY : that.y;

                if (resetX == that.x && resetY == that.y) {
                    if (that.moved) {
                        that.moved = false;
                        if (that.options.onScrollEnd) that.options.onScrollEnd.call(that);      // Execute custom code on scroll end
                    }

                    if (that.hScrollbar && that.options.hideScrollbar) {
                        if (vendor == 'webkit') that.hScrollbarWrapper.style[transitionDelay] = '300ms';
                        that.hScrollbarWrapper.style.opacity = '0';
                    }
                    if (that.vScrollbar && that.options.hideScrollbar) {
                        if (vendor == 'webkit') that.vScrollbarWrapper.style[transitionDelay] = '300ms';
                        that.vScrollbarWrapper.style.opacity = '0';
                    }

                    return;
                }

                that.scrollTo(resetX, resetY, time || 0);
            },

            _wheel:function (e) {
                e.preventDefault();
                var that = this,
                    wheelDeltaX, wheelDeltaY,
                    deltaX, deltaY,
                    deltaScale;

                if ('wheelDeltaX' in e) {
                    wheelDeltaX = e.wheelDeltaX / 12;
                    wheelDeltaY = e.wheelDeltaY / 12;
                } else if ('wheelDelta' in e) {
                    wheelDeltaX = wheelDeltaY = e.wheelDelta / 12;
                } else if ('detail' in e) {
                    wheelDeltaX = wheelDeltaY = -e.detail * 3;
                } else {
                    return;
                }

                if (that.options.wheelAction == 'zoom') {
                    deltaScale = that.scale * Math.pow(2, 1 / 3 * (wheelDeltaY ? wheelDeltaY / Math.abs(wheelDeltaY) : 0));
                    if (deltaScale < that.options.zoomMin) deltaScale = that.options.zoomMin;
                    if (deltaScale > that.options.zoomMax) deltaScale = that.options.zoomMax;

                    if (deltaScale != that.scale) {
                        if (!that.wheelZoomCount && that.options.onZoomStart) that.options.onZoomStart.call(that, e);
                        that.wheelZoomCount++;

                        that.zoom(e.pageX, e.pageY, deltaScale, 400);

                        setTimeout(function () {
                            that.wheelZoomCount--;
                            if (!that.wheelZoomCount && that.options.onZoomEnd) that.options.onZoomEnd.call(that, e, that.scale);
                        }, 400);
                    }

                    return;
                }

                deltaX = that.x + wheelDeltaX;
                deltaY = that.y + wheelDeltaY;

                if (deltaX > 0) deltaX = 0;
                else if (deltaX < that.maxScrollX) deltaX = that.maxScrollX;

                if (deltaY > that.minScrollY) deltaY = that.minScrollY;
                else if (deltaY < that.maxScrollY) deltaY = that.maxScrollY;

                if (that.maxScrollY < 0) {
                    that.scrollTo(0, deltaY, 0);
                }
            },

            _transitionEnd:function (e) {
                var that = this;

                if (e.target != that.scroller) return;

                that._unbind(TRNEND_EV);

                that._startAni();
            },


            /**
             *
             * Utilities
             *
             */
            _startAni:function () {
                var that = this,
                    startX = that.x, startY = that.y,
                    startTime = Date.now(),
                    step, easeOut,
                    animate;

                if (that.animating) return;

                if (!that.steps.length) {
                    that._resetPos(400);
                    return;
                }

                step = that.steps.shift();

                if (step.x == startX && step.y == startY) step.time = 0;

                that.animating = true;
                that.moved = true;

                if (that.options.useTransition) {
                    that._transitionTime(step.time);
                    that._pos(step.x, step.y);
                    that.animating = false;
                    if (step.time) that._bind(TRNEND_EV);
                    else that._resetPos(0);
                    return;
                }

                animate = function () {
                    var now = Date.now(),
                        newX, newY;

                    if (now >= startTime + step.time) {
                        that._pos(step.x, step.y);
                        that.animating = false;
                        if (that.options.onAnimationEnd) that.options.onAnimationEnd.call(that);            // Execute custom code on animation end
                        that._startAni();
                        return;
                    }

                    now = (now - startTime) / step.time - 1;
                    easeOut = m.sqrt(1 - now * now);
                    newX = (step.x - startX) * easeOut + startX;
                    newY = (step.y - startY) * easeOut + startY;
                    that._pos(newX, newY);
                    if (that.animating) that.aniTime = nextFrame(animate);
                };

                animate();
            },

            _transitionTime:function (time) {
                time += 'ms';
                this.scroller.style[transitionDuration] = time;
                if (this.hScrollbar) this.hScrollbarIndicator.style[transitionDuration] = time;
                if (this.vScrollbar) this.vScrollbarIndicator.style[transitionDuration] = time;
            },

            _momentum:function (dist, time, maxDistUpper, maxDistLower, size) {
                var deceleration = 0.0006,
                    speed = m.abs(dist) / time,
                    newDist = (speed * speed) / (2 * deceleration),
                    newTime = 0, outsideDist = 0;

                // Proportinally reduce speed if we are outside of the boundaries
                if (dist > 0 && newDist > maxDistUpper) {
                    outsideDist = size / (6 / (newDist / speed * deceleration));
                    maxDistUpper = maxDistUpper + outsideDist;
                    speed = speed * maxDistUpper / newDist;
                    newDist = maxDistUpper;
                } else if (dist < 0 && newDist > maxDistLower) {
                    outsideDist = size / (6 / (newDist / speed * deceleration));
                    maxDistLower = maxDistLower + outsideDist;
                    speed = speed * maxDistLower / newDist;
                    newDist = maxDistLower;
                }

                newDist = newDist * (dist < 0 ? -1 : 1);
                newTime = speed / deceleration;

                return { dist:newDist, time:m.round(newTime) };
            },

            _offset:function (el) {
                var left = -el.offsetLeft,
                    top = -el.offsetTop;

                while (el = el.offsetParent) {
                    left -= el.offsetLeft;
                    top -= el.offsetTop;
                }

                if (el != this.wrapper) {
                    left *= this.scale;
                    top *= this.scale;
                }

                return { left:left, top:top };
            },

            _snap:function (x, y) {
                var that = this,
                    i, l,
                    page, time,
                    sizeX, sizeY;

                // Check page X
                page = that.pagesX.length - 1;
                //custom - fix for loop
                l = that.pagesX.length;
                for (i = 0; i < l; i++) {
    //            for (i = 0, l = that.pagesX.length; i < l; i++) {
                    if (x >= that.pagesX[i]) {
                        page = i;
                        break;
                    }
                }
                if (page == that.currPageX && page > 0 && that.dirX < 0) page--;
                x = that.pagesX[page];
                sizeX = m.abs(x - that.pagesX[that.currPageX]);
                sizeX = sizeX ? m.abs(that.x - x) / sizeX * 500 : 0;
                that.currPageX = page;

                // Check page Y
                page = that.pagesY.length - 1;
                for (i = 0; i < page; i++) {
                    if (y >= that.pagesY[i]) {
                        page = i;
                        break;
                    }
                }
                if (page == that.currPageY && page > 0 && that.dirY < 0) page--;
                y = that.pagesY[page];
                sizeY = m.abs(y - that.pagesY[that.currPageY]);
                sizeY = sizeY ? m.abs(that.y - y) / sizeY * 500 : 0;
                that.currPageY = page;

                // Snap with constant speed (proportional duration)
                time = m.round(m.max(sizeX, sizeY)) || 200;

                return { x:x, y:y, time:time };
            },

            _bind:function (type, el, bubble) {
                if(this.scroller.addEventListener)
                    (el || this.scroller).addEventListener(type, this, !!bubble);
                else
                    (el || this.scroller).attachEvent(type, this, !!bubble);
            },

            _unbind:function (type, el, bubble) {
                if(this.scroller.removeEventListener)
                    (el || this.scroller).removeEventListener(type, this, !!bubble);
                else
                    (el || this.scroller).detachEvent(type, this, !!bubble);
            },


            /**
             *
             * Public methods
             *
             */
            destroy:function () {
                var that = this;

                that.scroller.style[transform] = '';

                // Remove the scrollbars
                that.hScrollbar = false;
                that.vScrollbar = false;
                that._scrollbar('h');
                that._scrollbar('v');

                // Remove the event listeners
                that._unbind(RESIZE_EV, window);
                that._unbind(START_EV);
                that._unbind(MOVE_EV, window);
                that._unbind(END_EV, window);
                that._unbind(CANCEL_EV, window);

                if (!that.options.hasTouch) {
                    that._unbind('DOMMouseScroll');
                    that._unbind('mousewheel');
                }

                if (that.options.useTransition) that._unbind(TRNEND_EV);

                if (that.options.checkDOMChanges) clearInterval(that.checkDOMTime);

                if (that.options.onDestroy) that.options.onDestroy.call(that);
            },

            refresh:function () {
                var that = this,
                    offset,
                    i, l,
                    els,
                    pos = 0,
                    page = 0;

                if (that.scale < that.options.zoomMin) that.scale = that.options.zoomMin;
                that.wrapperW = that.wrapper.clientWidth || 1;
                that.wrapperH = that.wrapper.clientHeight || 1;

                that.minScrollY = -that.options.topOffset || 0;
                that.scrollerW = m.round(that.scroller.offsetWidth * that.scale);
                that.scrollerH = m.round((that.scroller.offsetHeight + that.minScrollY) * that.scale);
                that.maxScrollX = that.wrapperW - that.scrollerW;
                that.maxScrollY = that.wrapperH - that.scrollerH + that.minScrollY;
                that.dirX = 0;
                that.dirY = 0;

                if (that.options.onRefresh) that.options.onRefresh.call(that);

                that.hScroll = that.options.hScroll && that.maxScrollX < 0;
                that.vScroll = that.options.vScroll && (!that.options.bounceLock && !that.hScroll || that.scrollerH > that.wrapperH);

                that.hScrollbar = that.hScroll && that.options.hScrollbar;
                that.vScrollbar = that.vScroll && that.options.vScrollbar && that.scrollerH > that.wrapperH;

                offset = that._offset(that.wrapper);
                that.wrapperOffsetLeft = -offset.left;
                that.wrapperOffsetTop = -offset.top;

                // Prepare snap
                if (typeof that.options.snap == 'string') {
                    that.pagesX = [];
                    that.pagesY = [];
                    els = that.scroller.querySelectorAll(that.options.snap);
                    //custom - fix for loop
                    l = els.length;
                    for (i = 0; i < l; i++) {
                        pos = that._offset(els[i]);
                        pos.left += that.wrapperOffsetLeft;
                        pos.top += that.wrapperOffsetTop;
                        that.pagesX[i] = pos.left < that.maxScrollX ? that.maxScrollX : pos.left * that.scale;
                        that.pagesY[i] = pos.top < that.maxScrollY ? that.maxScrollY : pos.top * that.scale;
                    }
                } else if (that.options.snap) {
                    that.pagesX = [];
                    while (pos >= that.maxScrollX) {
                        that.pagesX[page] = pos;
                        pos = pos - that.wrapperW;
                        page++;
                    }
                    if (that.maxScrollX % that.wrapperW) that.pagesX[that.pagesX.length] = that.maxScrollX - that.pagesX[that.pagesX.length - 1] + that.pagesX[that.pagesX.length - 1];

                    pos = 0;
                    page = 0;
                    that.pagesY = [];
                    while (pos >= that.maxScrollY) {
                        that.pagesY[page] = pos;
                        pos = pos - that.wrapperH;
                        page++;
                    }
                    if (that.maxScrollY % that.wrapperH) that.pagesY[that.pagesY.length] = that.maxScrollY - that.pagesY[that.pagesY.length - 1] + that.pagesY[that.pagesY.length - 1];
                }

                // Prepare the scrollbars
                that._scrollbar('h');
                that._scrollbar('v');

                if (!that.zoomed) {
                    that.scroller.style[transitionDuration] = '0';
                    that._resetPos(400);
                }
            },

            scrollTo:function (x, y, time, relative) {
                var that = this,
                    step = x,
                    i, l;

                that.stop();

                if (!step.length) step = [
                    { x:x, y:y, time:time, relative:relative }
                ];
                 //custom - fix for loop
                l = step.length;
                for (i = 0; i < l; i++) {
                    if (step[i].relative) {
                        step[i].x = that.x - step[i].x;
                        step[i].y = that.y - step[i].y;
                    }
                    that.steps.push({ x:step[i].x, y:step[i].y, time:step[i].time || 0 });
                }

                that._startAni();
            },

            scrollToElement:function (el, time) {
                var that = this, pos;
                el = el.nodeType ? el : that.scroller.querySelector(el);
                if (!el) return;

                pos = that._offset(el);
                pos.left += that.wrapperOffsetLeft;
                pos.top += that.wrapperOffsetTop;

                pos.left = pos.left > 0 ? 0 : pos.left < that.maxScrollX ? that.maxScrollX : pos.left;
                pos.top = pos.top > that.minScrollY ? that.minScrollY : pos.top < that.maxScrollY ? that.maxScrollY : pos.top;
                time = time === undefined ? m.max(m.abs(pos.left) * 2, m.abs(pos.top) * 2) : time;

                that.scrollTo(pos.left, pos.top, time);
            },

            scrollToPage:function (pageX, pageY, time) {
                var that = this, x, y;

                time = time === undefined ? 400 : time;

                if (that.options.onScrollStart) that.options.onScrollStart.call(that);

                if (that.options.snap) {
                    pageX = pageX == 'next' ? that.currPageX + 1 : pageX == 'prev' ? that.currPageX - 1 : pageX;
                    pageY = pageY == 'next' ? that.currPageY + 1 : pageY == 'prev' ? that.currPageY - 1 : pageY;

                    pageX = pageX < 0 ? 0 : pageX > that.pagesX.length - 1 ? that.pagesX.length - 1 : pageX;
                    pageY = pageY < 0 ? 0 : pageY > that.pagesY.length - 1 ? that.pagesY.length - 1 : pageY;

                    that.currPageX = pageX;
                    that.currPageY = pageY;
                    x = that.pagesX[pageX];
                    y = that.pagesY[pageY];
                } else {
                    x = -that.wrapperW * pageX;
                    y = -that.wrapperH * pageY;
                    if (x < that.maxScrollX) x = that.maxScrollX;
                    if (y < that.maxScrollY) y = that.maxScrollY;
                }

                that.scrollTo(x, y, time);
            },

            disable:function () {
                this.stop();
                this._resetPos(0);
                this.enabled = false;

                // If disabled after touchstart we make sure that there are no left over events
                this._unbind(MOVE_EV, window);
                this._unbind(END_EV, window);
                this._unbind(CANCEL_EV, window);
            },

            enable:function () {
                this.enabled = true;
            },

            stop:function () {
                if (this.options.useTransition) this._unbind(TRNEND_EV);
                else cancelFrame(this.aniTime);
                this.steps = [];
                this.moved = false;
                this.animating = false;
            },

            zoom:function (x, y, scale, time) {
                var that = this,
                    relScale = scale / that.scale;

                if (!that.options.useTransform) return;

                that.zoomed = true;
                time = time === undefined ? 200 : time;
                x = x - that.wrapperOffsetLeft - that.x;
                y = y - that.wrapperOffsetTop - that.y;
                that.x = x - x * relScale + that.x;
                that.y = y - y * relScale + that.y;

                that.scale = scale;
                that.refresh();

                that.x = that.x > 0 ? 0 : that.x < that.maxScrollX ? that.maxScrollX : that.x;
                that.y = that.y > that.minScrollY ? that.minScrollY : that.y < that.maxScrollY ? that.maxScrollY : that.y;

                //custom   - fix for inner container to be in the middle
                if (that.keepInCenterH) {
                    if (that.scrollerW < that.wrapperW) {
                        that.x = (that.wrapperW - that.scrollerW) / 2;
                    }
                }
                if (that.keepInCenterV) {
                    if (that.scrollerH < that.wrapperH) {
                        that.y = (that.wrapperH - that.scrollerH) / 2;
                    }
                }
                that.scroller.style[transitionDuration] = time + 'ms';
                that.scroller.style[transform] = 'translate(' + that.x + 'px,' + that.y + 'px) scale(' + scale + ')' + translateZ;
                that.zoomed = false;
            },

            isReady:function () {
                return !this.moved && !this.zoomed && !this.animating;
            },

            // custom
            setX:function (value) {
                this.x = value;
            }
        };

        function prefixStyle(style) {
            if (vendor === '') return style;

            style = style.charAt(0).toUpperCase() + style.substr(1);
            return vendor + style;
        }

        dummyStyle = null;  // for the sake of it

        if (typeof exports !== 'undefined') exports.iScroll = iScroll;
        else window.iScroll = iScroll;

    })(window, document);

    /*
     * jQuery Easing v1.3 - http://gsgd.co.uk/sandbox/jquery/easing/
     *
     * Uses the built in easing capabilities added In jQuery 1.1
     * to offer multiple easing options
     *
     * TERMS OF USE - jQuery Easing
     * 
     * Open source under the BSD License. 
     * 
     * Copyright Ā© 2008 George McGinley Smith
     * All rights reserved.
     * 
     * Redistribution and use in source and binary forms, with or without modification, 
     * are permitted provided that the following conditions are met:
     * 
     * Redistributions of source code must retain the above copyright notice, this list of 
     * conditions and the following disclaimer.
     * Redistributions in binary form must reproduce the above copyright notice, this list 
     * of conditions and the following disclaimer in the documentation and/or other materials 
     * provided with the distribution.
     * 
     * Neither the name of the author nor the names of contributors may be used to endorse 
     * or promote products derived from this software without specific prior written permission.
     * 
     * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY 
     * EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
     * MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
     *  COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
     *  EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE
     *  GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED 
     * AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
     *  NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED 
     * OF THE POSSIBILITY OF SUCH DAMAGE. 
     *
    */

    // t: current time, b: begInnIng value, c: change In value, d: duration
    jQuery.easing['jswing'] = jQuery.easing['swing'];

    jQuery.extend( jQuery.easing,
    {
        def: 'easeOutQuad',
        swing: function (x, t, b, c, d) {
            //alert(jQuery.easing.default);
            return jQuery.easing[jQuery.easing.def](x, t, b, c, d);
        },
        easeInQuad: function (x, t, b, c, d) {
            return c*(t/=d)*t + b;
        },
        easeOutQuad: function (x, t, b, c, d) {
            return -c *(t/=d)*(t-2) + b;
        },
        easeInOutQuad: function (x, t, b, c, d) {
            if ((t/=d/2) < 1) return c/2*t*t + b;
            return -c/2 * ((--t)*(t-2) - 1) + b;
        },
        easeInCubic: function (x, t, b, c, d) {
            return c*(t/=d)*t*t + b;
        },
        easeOutCubic: function (x, t, b, c, d) {
            return c*((t=t/d-1)*t*t + 1) + b;
        },
        easeInOutCubic: function (x, t, b, c, d) {
            if ((t/=d/2) < 1) return c/2*t*t*t + b;
            return c/2*((t-=2)*t*t + 2) + b;
        },
        easeInQuart: function (x, t, b, c, d) {
            return c*(t/=d)*t*t*t + b;
        },
        easeOutQuart: function (x, t, b, c, d) {
            return -c * ((t=t/d-1)*t*t*t - 1) + b;
        },
        easeInOutQuart: function (x, t, b, c, d) {
            if ((t/=d/2) < 1) return c/2*t*t*t*t + b;
            return -c/2 * ((t-=2)*t*t*t - 2) + b;
        },
        easeInQuint: function (x, t, b, c, d) {
            return c*(t/=d)*t*t*t*t + b;
        },
        easeOutQuint: function (x, t, b, c, d) {
            return c*((t=t/d-1)*t*t*t*t + 1) + b;
        },
        easeInOutQuint: function (x, t, b, c, d) {
            if ((t/=d/2) < 1) return c/2*t*t*t*t*t + b;
            return c/2*((t-=2)*t*t*t*t + 2) + b;
        },
        easeInSine: function (x, t, b, c, d) {
            return -c * Math.cos(t/d * (Math.PI/2)) + c + b;
        },
        easeOutSine: function (x, t, b, c, d) {
            return c * Math.sin(t/d * (Math.PI/2)) + b;
        },
        easeInOutSine: function (x, t, b, c, d) {
            return -c/2 * (Math.cos(Math.PI*t/d) - 1) + b;
        },
        easeInExpo: function (x, t, b, c, d) {
            return (t==0) ? b : c * Math.pow(2, 10 * (t/d - 1)) + b;
        },
        easeOutExpo: function (x, t, b, c, d) {
            return (t==d) ? b+c : c * (-Math.pow(2, -10 * t/d) + 1) + b;
        },
        easeInOutExpo: function (x, t, b, c, d) {
            if (t==0) return b;
            if (t==d) return b+c;
            if ((t/=d/2) < 1) return c/2 * Math.pow(2, 10 * (t - 1)) + b;
            return c/2 * (-Math.pow(2, -10 * --t) + 2) + b;
        },
        easeInCirc: function (x, t, b, c, d) {
            return -c * (Math.sqrt(1 - (t/=d)*t) - 1) + b;
        },
        easeOutCirc: function (x, t, b, c, d) {
            return c * Math.sqrt(1 - (t=t/d-1)*t) + b;
        },
        easeInOutCirc: function (x, t, b, c, d) {
            if ((t/=d/2) < 1) return -c/2 * (Math.sqrt(1 - t*t) - 1) + b;
            return c/2 * (Math.sqrt(1 - (t-=2)*t) + 1) + b;
        },
        easeInElastic: function (x, t, b, c, d) {
            var s=1.70158;var p=0;var a=c;
            if (t==0) return b;  if ((t/=d)==1) return b+c;  if (!p) p=d*.3;
            if (a < Math.abs(c)) { a=c; var s=p/4; }
            else var s = p/(2*Math.PI) * Math.asin (c/a);
            return -(a*Math.pow(2,10*(t-=1)) * Math.sin( (t*d-s)*(2*Math.PI)/p )) + b;
        },
        easeOutElastic: function (x, t, b, c, d) {
            var s=1.70158;var p=0;var a=c;
            if (t==0) return b;  if ((t/=d)==1) return b+c;  if (!p) p=d*.3;
            if (a < Math.abs(c)) { a=c; var s=p/4; }
            else var s = p/(2*Math.PI) * Math.asin (c/a);
            return a*Math.pow(2,-10*t) * Math.sin( (t*d-s)*(2*Math.PI)/p ) + c + b;
        },
        easeInOutElastic: function (x, t, b, c, d) {
            var s=1.70158;var p=0;var a=c;
            if (t==0) return b;  if ((t/=d/2)==2) return b+c;  if (!p) p=d*(.3*1.5);
            if (a < Math.abs(c)) { a=c; var s=p/4; }
            else var s = p/(2*Math.PI) * Math.asin (c/a);
            if (t < 1) return -.5*(a*Math.pow(2,10*(t-=1)) * Math.sin( (t*d-s)*(2*Math.PI)/p )) + b;
            return a*Math.pow(2,-10*(t-=1)) * Math.sin( (t*d-s)*(2*Math.PI)/p )*.5 + c + b;
        },
        easeInBack: function (x, t, b, c, d, s) {
            if (s == undefined) s = 1.70158;
            return c*(t/=d)*t*((s+1)*t - s) + b;
        },
        easeOutBack: function (x, t, b, c, d, s) {
            if (s == undefined) s = 1.70158;
            return c*((t=t/d-1)*t*((s+1)*t + s) + 1) + b;
        },
        easeInOutBack: function (x, t, b, c, d, s) {
            if (s == undefined) s = 1.70158; 
            if ((t/=d/2) < 1) return c/2*(t*t*(((s*=(1.525))+1)*t - s)) + b;
            return c/2*((t-=2)*t*(((s*=(1.525))+1)*t + s) + 2) + b;
        },
        easeInBounce: function (x, t, b, c, d) {
            return c - jQuery.easing.easeOutBounce (x, d-t, 0, c, d) + b;
        },
        easeOutBounce: function (x, t, b, c, d) {
            if ((t/=d) < (1/2.75)) {
                return c*(7.5625*t*t) + b;
            } else if (t < (2/2.75)) {
                return c*(7.5625*(t-=(1.5/2.75))*t + .75) + b;
            } else if (t < (2.5/2.75)) {
                return c*(7.5625*(t-=(2.25/2.75))*t + .9375) + b;
            } else {
                return c*(7.5625*(t-=(2.625/2.75))*t + .984375) + b;
            }
        },
        easeInOutBounce: function (x, t, b, c, d) {
            if (t < d/2) return jQuery.easing.easeInBounce (x, t*2, 0, c, d) * .5 + b;
            return jQuery.easing.easeOutBounce (x, t*2-d, 0, c, d) * .5 + c*.5 + b;
        }
    });

    /*
     *
     * TERMS OF USE - EASING EQUATIONS
     * 
     * Open source under the BSD License. 
     * 
     * Copyright Ā© 2001 Robert Penner
     * All rights reserved.
     * 
     * Redistribution and use in source and binary forms, with or without modification, 
     * are permitted provided that the following conditions are met:
     * 
     * Redistributions of source code must retain the above copyright notice, this list of 
     * conditions and the following disclaimer.
     * Redistributions in binary form must reproduce the above copyright notice, this list 
     * of conditions and the following disclaimer in the documentation and/or other materials 
     * provided with the distribution.
     * 
     * Neither the name of the author nor the names of contributors may be used to endorse 
     * or promote products derived from this software without specific prior written permission.
     * 
     * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY 
     * EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
     * MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
     *  COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
     *  EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE
     *  GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED 
     * AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
     *  NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED 
     * OF THE POSSIBILITY OF SUCH DAMAGE. 
     *
     */
    /*! jQuery plugin for Hammer.JS - v1.1.3 - 2014-05-20
     * http://eightmedia.github.com/hammer.js
     *
     * Copyright (c) 2014 Jorik Tangelder <j.tangelder@gmail.com>;
     * Licensed under the MIT license */
    (function(window, undefined) {
      'use strict';

    /**
     * @main
     * @module hammer
     *
     * @class Hammer
     * @static
     */

    /**
     * Hammer, use this to create instances
     * ````
     * var hammertime = new Hammer(myElement);
     * ````
     *
     * @method Hammer
     * @param {HTMLElement} element
     * @param {Object} [options={}]
     * @return {Hammer.Instance}
     */
    var Hammer = function Hammer(element, options) {
        return new Hammer.Instance(element, options || {});
    };

    /**
     * version, as defined in package.json
     * the value will be set at each build
     * @property VERSION
     * @final
     * @type {String}
     */
    Hammer.VERSION = '1.1.3';

    /**
     * default settings.
     * more settings are defined per gesture at `/gestures`. Each gesture can be disabled/enabled
     * by setting it's name (like `swipe`) to false.
     * You can set the defaults for all instances by changing this object before creating an instance.
     * @example
     * ````
     *  Hammer.defaults.drag = false;
     *  Hammer.defaults.behavior.touchAction = 'pan-y';
     *  delete Hammer.defaults.behavior.userSelect;
     * ````
     * @property defaults
     * @type {Object}
     */
    Hammer.defaults = {
        /**
         * this setting object adds styles and attributes to the element to prevent the browser from doing
         * its native behavior. The css properties are auto prefixed for the browsers when needed.
         * @property defaults.behavior
         * @type {Object}
         */
        behavior: {
            /**
             * Disables text selection to improve the dragging gesture. When the value is `none` it also sets
             * `onselectstart=false` for IE on the element. Mainly for desktop browsers.
             * @property defaults.behavior.userSelect
             * @type {String}
             * @default 'none'
             */
            userSelect: 'none',

            /**
             * Specifies whether and how a given region can be manipulated by the user (for instance, by panning or zooming).
             * Used by Chrome 35> and IE10>. By default this makes the element blocking any touch event.
             * @property defaults.behavior.touchAction
             * @type {String}
             * @default: 'pan-y'
             */
            touchAction: 'pan-y',

            /**
             * Disables the default callout shown when you touch and hold a touch target.
             * On iOS, when you touch and hold a touch target such as a link, Safari displays
             * a callout containing information about the link. This property allows you to disable that callout.
             * @property defaults.behavior.touchCallout
             * @type {String}
             * @default 'none'
             */
            touchCallout: 'none',

            /**
             * Specifies whether zooming is enabled. Used by IE10>
             * @property defaults.behavior.contentZooming
             * @type {String}
             * @default 'none'
             */
            contentZooming: 'none',

            /**
             * Specifies that an entire element should be draggable instead of its contents.
             * Mainly for desktop browsers.
             * @property defaults.behavior.userDrag
             * @type {String}
             * @default 'none'
             */
            userDrag: 'none',

            /**
             * Overrides the highlight color shown when the user taps a link or a JavaScript
             * clickable element in Safari on iPhone. This property obeys the alpha value, if specified.
             *
             * If you don't specify an alpha value, Safari on iPhone applies a default alpha value
             * to the color. To disable tap highlighting, set the alpha value to 0 (invisible).
             * If you set the alpha value to 1.0 (opaque), the element is not visible when tapped.
             * @property defaults.behavior.tapHighlightColor
             * @type {String}
             * @default 'rgba(0,0,0,0)'
             */
            tapHighlightColor: 'rgba(0,0,0,0)'
        }
    };

    /**
     * hammer document where the base events are added at
     * @property DOCUMENT
     * @type {HTMLElement}
     * @default window.document
     */
    Hammer.DOCUMENT = document;

    /**
     * detect support for pointer events
     * @property HAS_POINTEREVENTS
     * @type {Boolean}
     */
    Hammer.HAS_POINTEREVENTS = navigator.pointerEnabled || navigator.msPointerEnabled;

    /**
     * detect support for touch events
     * @property HAS_TOUCHEVENTS
     * @type {Boolean}
     */
    Hammer.HAS_TOUCHEVENTS = ('ontouchstart' in window);

    /**
     * detect mobile browsers
     * @property IS_MOBILE
     * @type {Boolean}
     */
    Hammer.IS_MOBILE = /mobile|tablet|ip(ad|hone|od)|android|silk/i.test(navigator.userAgent);

    /**
     * detect if we want to support mouseevents at all
     * @property NO_MOUSEEVENTS
     * @type {Boolean}
     */
    Hammer.NO_MOUSEEVENTS = (Hammer.HAS_TOUCHEVENTS && Hammer.IS_MOBILE) || Hammer.HAS_POINTEREVENTS;

    /**
     * interval in which Hammer recalculates current velocity/direction/angle in ms
     * @property CALCULATE_INTERVAL
     * @type {Number}
     * @default 25
     */
    Hammer.CALCULATE_INTERVAL = 25;

    /**
     * eventtypes per touchevent (start, move, end) are filled by `Event.determineEventTypes` on `setup`
     * the object contains the DOM event names per type (`EVENT_START`, `EVENT_MOVE`, `EVENT_END`)
     * @property EVENT_TYPES
     * @private
     * @writeOnce
     * @type {Object}
     */
    var EVENT_TYPES = {};

    /**
     * direction strings, for safe comparisons
     * @property DIRECTION_DOWN|LEFT|UP|RIGHT
     * @final
     * @type {String}
     * @default 'down' 'left' 'up' 'right'
     */
    var DIRECTION_DOWN = Hammer.DIRECTION_DOWN = 'down';
    var DIRECTION_LEFT = Hammer.DIRECTION_LEFT = 'left';
    var DIRECTION_UP = Hammer.DIRECTION_UP = 'up';
    var DIRECTION_RIGHT = Hammer.DIRECTION_RIGHT = 'right';

    /**
     * pointertype strings, for safe comparisons
     * @property POINTER_MOUSE|TOUCH|PEN
     * @final
     * @type {String}
     * @default 'mouse' 'touch' 'pen'
     */
    var POINTER_MOUSE = Hammer.POINTER_MOUSE = 'mouse';
    var POINTER_TOUCH = Hammer.POINTER_TOUCH = 'touch';
    var POINTER_PEN = Hammer.POINTER_PEN = 'pen';

    /**
     * eventtypes
     * @property EVENT_START|MOVE|END|RELEASE|TOUCH
     * @final
     * @type {String}
     * @default 'start' 'change' 'move' 'end' 'release' 'touch'
     */
    var EVENT_START = Hammer.EVENT_START = 'start';
    var EVENT_MOVE = Hammer.EVENT_MOVE = 'move';
    var EVENT_END = Hammer.EVENT_END = 'end';
    var EVENT_RELEASE = Hammer.EVENT_RELEASE = 'release';
    var EVENT_TOUCH = Hammer.EVENT_TOUCH = 'touch';

    /**
     * if the window events are set...
     * @property READY
     * @writeOnce
     * @type {Boolean}
     * @default false
     */
    Hammer.READY = false;

    /**
     * plugins namespace
     * @property plugins
     * @type {Object}
     */
    Hammer.plugins = Hammer.plugins || {};

    /**
     * gestures namespace
     * see `/gestures` for the definitions
     * @property gestures
     * @type {Object}
     */
    Hammer.gestures = Hammer.gestures || {};

    /**
     * setup events to detect gestures on the document
     * this function is called when creating an new instance
     * @private
     */
    function setup() {
        if(Hammer.READY) {
            return;
        }

        // find what eventtypes we add listeners to
        Event.determineEventTypes();

        // Register all gestures inside Hammer.gestures
        Utils.each(Hammer.gestures, function(gesture) {
            Detection.register(gesture);
        });

        // Add touch events on the document
        Event.onTouch(Hammer.DOCUMENT, EVENT_MOVE, Detection.detect);
        Event.onTouch(Hammer.DOCUMENT, EVENT_END, Detection.detect);

        // Hammer is ready...!
        Hammer.READY = true;
    }

    /**
     * @module hammer
     *
     * @class Utils
     * @static
     */
    var Utils = Hammer.utils = {
        /**
         * extend method, could also be used for cloning when `dest` is an empty object.
         * changes the dest object
         * @method extend
         * @param {Object} dest
         * @param {Object} src
         * @param {Boolean} [merge=false]  do a merge
         * @return {Object} dest
         */
        extend: function extend(dest, src, merge) {
            for(var key in src) {
                if(!src.hasOwnProperty(key) || (dest[key] !== undefined && merge)) {
                    continue;
                }
                dest[key] = src[key];
            }
            return dest;
        },

        /**
         * simple addEventListener wrapper
         * @method on
         * @param {HTMLElement} element
         * @param {String} type
         * @param {Function} handler
         */
        on: function on(element, type, handler) {
            element.addEventListener(type, handler, false);
        },

        /**
         * simple removeEventListener wrapper
         * @method off
         * @param {HTMLElement} element
         * @param {String} type
         * @param {Function} handler
         */
        off: function off(element, type, handler) {
            element.removeEventListener(type, handler, false);
        },

        /**
         * forEach over arrays and objects
         * @method each
         * @param {Object|Array} obj
         * @param {Function} iterator
         * @param {any} iterator.item
         * @param {Number} iterator.index
         * @param {Object|Array} iterator.obj the source object
         * @param {Object} context value to use as `this` in the iterator
         */
        each: function each(obj, iterator, context) {
            var i, len;

            // native forEach on arrays
            if('forEach' in obj) {
                obj.forEach(iterator, context);
            // arrays
            } else if(obj.length !== undefined) {
                for(i = 0, len = obj.length; i < len; i++) {
                    if(iterator.call(context, obj[i], i, obj) === false) {
                        return;
                    }
                }
            // objects
            } else {
                for(i in obj) {
                    if(obj.hasOwnProperty(i) &&
                        iterator.call(context, obj[i], i, obj) === false) {
                        return;
                    }
                }
            }
        },

        /**
         * find if a string contains the string using indexOf
         * @method inStr
         * @param {String} src
         * @param {String} find
         * @return {Boolean} found
         */
        inStr: function inStr(src, find) {
            return src.indexOf(find) > -1;
        },

        /**
         * find if a array contains the object using indexOf or a simple polyfill
         * @method inArray
         * @param {String} src
         * @param {String} find
         * @return {Boolean|Number} false when not found, or the index
         */
        inArray: function inArray(src, find) {
            if(src.indexOf) {
                var index = src.indexOf(find);
                return (index === -1) ? false : index;
            } else {
                for(var i = 0, len = src.length; i < len; i++) {
                    if(src[i] === find) {
                        return i;
                    }
                }
                return false;
            }
        },

        /**
         * convert an array-like object (`arguments`, `touchlist`) to an array
         * @method toArray
         * @param {Object} obj
         * @return {Array}
         */
        toArray: function toArray(obj) {
            return Array.prototype.slice.call(obj, 0);
        },

        /**
         * find if a node is in the given parent
         * @method hasParent
         * @param {HTMLElement} node
         * @param {HTMLElement} parent
         * @return {Boolean} found
         */
        hasParent: function hasParent(node, parent) {
            while(node) {
                if(node == parent) {
                    return true;
                }
                node = node.parentNode;
            }
            return false;
        },

        /**
         * get the center of all the touches
         * @method getCenter
         * @param {Array} touches
         * @return {Object} center contains `pageX`, `pageY`, `clientX` and `clientY` properties
         */
        getCenter: function getCenter(touches) {
            var pageX = [],
                pageY = [],
                clientX = [],
                clientY = [],
                min = Math.min,
                max = Math.max;

            // no need to loop when only one touch
            if(touches.length === 1) {
                return {
                    pageX: touches[0].pageX,
                    pageY: touches[0].pageY,
                    clientX: touches[0].clientX,
                    clientY: touches[0].clientY
                };
            }

            Utils.each(touches, function(touch) {
                pageX.push(touch.pageX);
                pageY.push(touch.pageY);
                clientX.push(touch.clientX);
                clientY.push(touch.clientY);
            });

            return {
                pageX: (min.apply(Math, pageX) + max.apply(Math, pageX)) / 2,
                pageY: (min.apply(Math, pageY) + max.apply(Math, pageY)) / 2,
                clientX: (min.apply(Math, clientX) + max.apply(Math, clientX)) / 2,
                clientY: (min.apply(Math, clientY) + max.apply(Math, clientY)) / 2
            };
        },

        /**
         * calculate the velocity between two points. unit is in px per ms.
         * @method getVelocity
         * @param {Number} deltaTime
         * @param {Number} deltaX
         * @param {Number} deltaY
         * @return {Object} velocity `x` and `y`
         */
        getVelocity: function getVelocity(deltaTime, deltaX, deltaY) {
            return {
                x: Math.abs(deltaX / deltaTime) || 0,
                y: Math.abs(deltaY / deltaTime) || 0
            };
        },

        /**
         * calculate the angle between two coordinates
         * @method getAngle
         * @param {Touch} touch1
         * @param {Touch} touch2
         * @return {Number} angle
         */
        getAngle: function getAngle(touch1, touch2) {
            var x = touch2.clientX - touch1.clientX,
                y = touch2.clientY - touch1.clientY;

            return Math.atan2(y, x) * 180 / Math.PI;
        },

        /**
         * do a small comparision to get the direction between two touches.
         * @method getDirection
         * @param {Touch} touch1
         * @param {Touch} touch2
         * @return {String} direction matches `DIRECTION_LEFT|RIGHT|UP|DOWN`
         */
        getDirection: function getDirection(touch1, touch2) {
            var x = Math.abs(touch1.clientX - touch2.clientX),
                y = Math.abs(touch1.clientY - touch2.clientY);

            if(x >= y) {
                return touch1.clientX - touch2.clientX > 0 ? DIRECTION_LEFT : DIRECTION_RIGHT;
            }
            return touch1.clientY - touch2.clientY > 0 ? DIRECTION_UP : DIRECTION_DOWN;
        },

        /**
         * calculate the distance between two touches
         * @method getDistance
         * @param {Touch}touch1
         * @param {Touch} touch2
         * @return {Number} distance
         */
        getDistance: function getDistance(touch1, touch2) {
            var x = touch2.clientX - touch1.clientX,
                y = touch2.clientY - touch1.clientY;

            return Math.sqrt((x * x) + (y * y));
        },

        /**
         * calculate the scale factor between two touchLists
         * no scale is 1, and goes down to 0 when pinched together, and bigger when pinched out
         * @method getScale
         * @param {Array} start array of touches
         * @param {Array} end array of touches
         * @return {Number} scale
         */
        getScale: function getScale(start, end) {
            // need two fingers...
            if(start.length >= 2 && end.length >= 2) {
                return this.getDistance(end[0], end[1]) / this.getDistance(start[0], start[1]);
            }
            return 1;
        },

        /**
         * calculate the rotation degrees between two touchLists
         * @method getRotation
         * @param {Array} start array of touches
         * @param {Array} end array of touches
         * @return {Number} rotation
         */
        getRotation: function getRotation(start, end) {
            // need two fingers
            if(start.length >= 2 && end.length >= 2) {
                return this.getAngle(end[1], end[0]) - this.getAngle(start[1], start[0]);
            }
            return 0;
        },

        /**
         * find out if the direction is vertical   *
         * @method isVertical
         * @param {String} direction matches `DIRECTION_UP|DOWN`
         * @return {Boolean} is_vertical
         */
        isVertical: function isVertical(direction) {
            return direction == DIRECTION_UP || direction == DIRECTION_DOWN;
        },

        /**
         * set css properties with their prefixes
         * @param {HTMLElement} element
         * @param {String} prop
         * @param {String} value
         * @param {Boolean} [toggle=true]
         * @return {Boolean}
         */
        setPrefixedCss: function setPrefixedCss(element, prop, value, toggle) {
            var prefixes = ['', 'Webkit', 'Moz', 'O', 'ms'];
            prop = Utils.toCamelCase(prop);

            for(var i = 0; i < prefixes.length; i++) {
                var p = prop;
                // prefixes
                if(prefixes[i]) {
                    p = prefixes[i] + p.slice(0, 1).toUpperCase() + p.slice(1);
                }

                // test the style
                if(p in element.style) {
                    element.style[p] = (toggle == null || toggle) && value || '';
                    break;
                }
            }
        },

        /**
         * toggle browser default behavior by setting css properties.
         * `userSelect='none'` also sets `element.onselectstart` to false
         * `userDrag='none'` also sets `element.ondragstart` to false
         *
         * @method toggleBehavior
         * @param {HtmlElement} element
         * @param {Object} props
         * @param {Boolean} [toggle=true]
         */
        toggleBehavior: function toggleBehavior(element, props, toggle) {
            if(!props || !element || !element.style) {
                return;
            }

            // set the css properties
            Utils.each(props, function(value, prop) {
                Utils.setPrefixedCss(element, prop, value, toggle);
            });

            var falseFn = toggle && function() {
                return false;
            };

            // also the disable onselectstart
            if(props.userSelect == 'none') {
                element.onselectstart = falseFn;
            }
            // and disable ondragstart
            if(props.userDrag == 'none') {
                element.ondragstart = falseFn;
            }
        },

        /**
         * convert a string with underscores to camelCase
         * so prevent_default becomes preventDefault
         * @param {String} str
         * @return {String} camelCaseStr
         */
        toCamelCase: function toCamelCase(str) {
            return str.replace(/[_-]([a-z])/g, function(s) {
                return s[1].toUpperCase();
            });
        }
    };


    /**
     * @module hammer
     */

    /**
     * create new hammer instance
     * all methods should return the instance itself, so it is chainable.
     *
     * @class Instance
     * @constructor
     * @param {HTMLElement} element
     * @param {Object} [options={}] options are merged with `Hammer.defaults`
     * @return {Hammer.Instance}
     */
    Hammer.Instance = function(element, options) {
        var self = this;

        // setup HammerJS window events and register all gestures
        // this also sets up the default options
        setup();

        /**
         * @property element
         * @type {HTMLElement}
         */
        this.element = element;

        /**
         * @property enabled
         * @type {Boolean}
         * @protected
         */
        this.enabled = true;

        /**
         * options, merged with the defaults
         * options with an _ are converted to camelCase
         * @property options
         * @type {Object}
         */
        Utils.each(options, function(value, name) {
            delete options[name];
            options[Utils.toCamelCase(name)] = value;
        });

        this.options = Utils.extend(Utils.extend({}, Hammer.defaults), options || {});

        // add some css to the element to prevent the browser from doing its native behavoir
        if(this.options.behavior) {
            Utils.toggleBehavior(this.element, this.options.behavior, true);
        }

        /**
         * event start handler on the element to start the detection
         * @property eventStartHandler
         * @type {Object}
         */
        this.eventStartHandler = Event.onTouch(element, EVENT_START, function(ev) {
            if(self.enabled && ev.eventType == EVENT_START) {
                Detection.startDetect(self, ev);
            } else if(ev.eventType == EVENT_TOUCH) {
                Detection.detect(ev);
            }
        });

        /**
         * keep a list of user event handlers which needs to be removed when calling 'dispose'
         * @property eventHandlers
         * @type {Array}
         */
        this.eventHandlers = [];
    };

    Hammer.Instance.prototype = {
        /**
         * bind events to the instance
         * @method on
         * @chainable
         * @param {String} gestures multiple gestures by splitting with a space
         * @param {Function} handler
         * @param {Object} handler.ev event object
         */
        on: function onEvent(gestures, handler) {
            var self = this;
            Event.on(self.element, gestures, handler, function(type) {
                self.eventHandlers.push({ gesture: type, handler: handler });
            });
            return self;
        },

        /**
         * unbind events to the instance
         * @method off
         * @chainable
         * @param {String} gestures
         * @param {Function} handler
         */
        off: function offEvent(gestures, handler) {
            var self = this;

            Event.off(self.element, gestures, handler, function(type) {
                var index = Utils.inArray({ gesture: type, handler: handler });
                if(index !== false) {
                    self.eventHandlers.splice(index, 1);
                }
            });
            return self;
        },

        /**
         * trigger gesture event
         * @method trigger
         * @chainable
         * @param {String} gesture
         * @param {Object} [eventData]
         */
        trigger: function triggerEvent(gesture, eventData) {
            // optional
            if(!eventData) {
                eventData = {};
            }

            // create DOM event
            var event = Hammer.DOCUMENT.createEvent('Event');
            event.initEvent(gesture, true, true);
            event.gesture = eventData;

            // trigger on the target if it is in the instance element,
            // this is for event delegation tricks
            var element = this.element;
            if(Utils.hasParent(eventData.target, element)) {
                element = eventData.target;
            }

            element.dispatchEvent(event);
            return this;
        },

        /**
         * enable of disable hammer.js detection
         * @method enable
         * @chainable
         * @param {Boolean} state
         */
        enable: function enable(state) {
            this.enabled = state;
            return this;
        },

        /**
         * dispose this hammer instance
         * @method dispose
         * @return {Null}
         */
        dispose: function dispose() {
            var i, eh;

            // undo all changes made by stop_browser_behavior
            Utils.toggleBehavior(this.element, this.options.behavior, false);

            // unbind all custom event handlers
            for(i = -1; (eh = this.eventHandlers[++i]);) {
                Utils.off(this.element, eh.gesture, eh.handler);
            }

            this.eventHandlers = [];

            // unbind the start event listener
            Event.off(this.element, EVENT_TYPES[EVENT_START], this.eventStartHandler);

            return null;
        }
    };


    /**
     * @module hammer
     */
    /**
     * @class Event
     * @static
     */
    var Event = Hammer.event = {
        /**
         * when touch events have been fired, this is true
         * this is used to stop mouse events
         * @property prevent_mouseevents
         * @private
         * @type {Boolean}
         */
        preventMouseEvents: false,

        /**
         * if EVENT_START has been fired
         * @property started
         * @private
         * @type {Boolean}
         */
        started: false,

        /**
         * when the mouse is hold down, this is true
         * @property should_detect
         * @private
         * @type {Boolean}
         */
        shouldDetect: false,

        /**
         * simple event binder with a hook and support for multiple types
         * @method on
         * @param {HTMLElement} element
         * @param {String} type
         * @param {Function} handler
         * @param {Function} [hook]
         * @param {Object} hook.type
         */
        on: function on(element, type, handler, hook) {
            var types = type.split(' ');
            Utils.each(types, function(type) {
                Utils.on(element, type, handler);
                hook && hook(type);
            });
        },

        /**
         * simple event unbinder with a hook and support for multiple types
         * @method off
         * @param {HTMLElement} element
         * @param {String} type
         * @param {Function} handler
         * @param {Function} [hook]
         * @param {Object} hook.type
         */
        off: function off(element, type, handler, hook) {
            var types = type.split(' ');
            Utils.each(types, function(type) {
                Utils.off(element, type, handler);
                hook && hook(type);
            });
        },

        /**
         * the core touch event handler.
         * this finds out if we should to detect gestures
         * @method onTouch
         * @param {HTMLElement} element
         * @param {String} eventType matches `EVENT_START|MOVE|END`
         * @param {Function} handler
         * @return onTouchHandler {Function} the core event handler
         */
        onTouch: function onTouch(element, eventType, handler) {
            var self = this;

            var onTouchHandler = function onTouchHandler(ev) {
                var srcType = ev.type.toLowerCase(),
                    isPointer = Hammer.HAS_POINTEREVENTS,
                    isMouse = Utils.inStr(srcType, 'mouse'),
                    triggerType;

                // if we are in a mouseevent, but there has been a touchevent triggered in this session
                // we want to do nothing. simply break out of the event.
                if(isMouse && self.preventMouseEvents) {
                    return;

                // mousebutton must be down
                } else if(isMouse && eventType == EVENT_START && ev.button === 0) {
                    self.preventMouseEvents = false;
                    self.shouldDetect = true;
                } else if(isPointer && eventType == EVENT_START) {
                    self.shouldDetect = (ev.buttons === 1 || PointerEvent.matchType(POINTER_TOUCH, ev));
                // just a valid start event, but no mouse
                } else if(!isMouse && eventType == EVENT_START) {
                    self.preventMouseEvents = true;
                    self.shouldDetect = true;
                }

                // update the pointer event before entering the detection
                if(isPointer && eventType != EVENT_END) {
                    PointerEvent.updatePointer(eventType, ev);
                }

                // we are in a touch/down state, so allowed detection of gestures
                if(self.shouldDetect) {
                    triggerType = self.doDetect.call(self, ev, eventType, element, handler);
                }

                // ...and we are done with the detection
                // so reset everything to start each detection totally fresh
                if(triggerType == EVENT_END) {
                    self.preventMouseEvents = false;
                    self.shouldDetect = false;
                    PointerEvent.reset();
                // update the pointerevent object after the detection
                }

                if(isPointer && eventType == EVENT_END) {
                    PointerEvent.updatePointer(eventType, ev);
                }
            };

            this.on(element, EVENT_TYPES[eventType], onTouchHandler);
            return onTouchHandler;
        },

        /**
         * the core detection method
         * this finds out what hammer-touch-events to trigger
         * @method doDetect
         * @param {Object} ev
         * @param {String} eventType matches `EVENT_START|MOVE|END`
         * @param {HTMLElement} element
         * @param {Function} handler
         * @return {String} triggerType matches `EVENT_START|MOVE|END`
         */
        doDetect: function doDetect(ev, eventType, element, handler) {
            var touchList = this.getTouchList(ev, eventType);
            var touchListLength = touchList.length;
            var triggerType = eventType;
            var triggerChange = touchList.trigger; // used by fakeMultitouch plugin
            var changedLength = touchListLength;

            // at each touchstart-like event we want also want to trigger a TOUCH event...
            if(eventType == EVENT_START) {
                triggerChange = EVENT_TOUCH;
            // ...the same for a touchend-like event
            } else if(eventType == EVENT_END) {
                triggerChange = EVENT_RELEASE;

                // keep track of how many touches have been removed
                changedLength = touchList.length - ((ev.changedTouches) ? ev.changedTouches.length : 1);
            }

            // after there are still touches on the screen,
            // we just want to trigger a MOVE event. so change the START or END to a MOVE
            // but only after detection has been started, the first time we actualy want a START
            if(changedLength > 0 && this.started) {
                triggerType = EVENT_MOVE;
            }

            // detection has been started, we keep track of this, see above
            this.started = true;

            // generate some event data, some basic information
            var evData = this.collectEventData(element, triggerType, touchList, ev);

            // trigger the triggerType event before the change (TOUCH, RELEASE) events
            // but the END event should be at last
            if(eventType != EVENT_END) {
                handler.call(Detection, evData);
            }

            // trigger a change (TOUCH, RELEASE) event, this means the length of the touches changed
            if(triggerChange) {
                evData.changedLength = changedLength;
                evData.eventType = triggerChange;

                handler.call(Detection, evData);

                evData.eventType = triggerType;
                delete evData.changedLength;
            }

            // trigger the END event
            if(triggerType == EVENT_END) {
                handler.call(Detection, evData);

                // ...and we are done with the detection
                // so reset everything to start each detection totally fresh
                this.started = false;
            }

            return triggerType;
        },

        /**
         * we have different events for each device/browser
         * determine what we need and set them in the EVENT_TYPES constant
         * the `onTouch` method is bind to these properties.
         * @method determineEventTypes
         * @return {Object} events
         */
        determineEventTypes: function determineEventTypes() {
            var types;
            if(Hammer.HAS_POINTEREVENTS) {
                if(window.PointerEvent) {
                    types = [
                        'pointerdown',
                        'pointermove',
                        'pointerup pointercancel lostpointercapture'
                    ];
                } else {
                    types = [
                        'MSPointerDown',
                        'MSPointerMove',
                        'MSPointerUp MSPointerCancel MSLostPointerCapture'
                    ];
                }
            } else if(Hammer.NO_MOUSEEVENTS) {
                types = [
                    'touchstart',
                    'touchmove',
                    'touchend touchcancel'
                ];
            } else {
                types = [
                    'touchstart mousedown',
                    'touchmove mousemove',
                    'touchend touchcancel mouseup'
                ];
            }

            EVENT_TYPES[EVENT_START] = types[0];
            EVENT_TYPES[EVENT_MOVE] = types[1];
            EVENT_TYPES[EVENT_END] = types[2];
            return EVENT_TYPES;
        },

        /**
         * create touchList depending on the event
         * @method getTouchList
         * @param {Object} ev
         * @param {String} eventType
         * @return {Array} touches
         */
        getTouchList: function getTouchList(ev, eventType) {
            // get the fake pointerEvent touchlist
            if(Hammer.HAS_POINTEREVENTS) {
                return PointerEvent.getTouchList();
            }

            // get the touchlist
            if(ev.touches) {
                if(eventType == EVENT_MOVE) {
                    return ev.touches;
                }

                var identifiers = [];
                var concat = [].concat(Utils.toArray(ev.touches), Utils.toArray(ev.changedTouches));
                var touchList = [];

                Utils.each(concat, function(touch) {
                    if(Utils.inArray(identifiers, touch.identifier) === false) {
                        touchList.push(touch);
                    }
                    identifiers.push(touch.identifier);
                });

                return touchList;
            }

            // make fake touchList from mouse position
            ev.identifier = 1;
            return [ev];
        },

        /**
         * collect basic event data
         * @method collectEventData
         * @param {HTMLElement} element
         * @param {String} eventType matches `EVENT_START|MOVE|END`
         * @param {Array} touches
         * @param {Object} ev
         * @return {Object} ev
         */
        collectEventData: function collectEventData(element, eventType, touches, ev) {
            // find out pointerType
            var pointerType = POINTER_TOUCH;
            if(Utils.inStr(ev.type, 'mouse') || PointerEvent.matchType(POINTER_MOUSE, ev)) {
                pointerType = POINTER_MOUSE;
            } else if(PointerEvent.matchType(POINTER_PEN, ev)) {
                pointerType = POINTER_PEN;
            }

            return {
                center: Utils.getCenter(touches),
                timeStamp: Date.now(),
                target: ev.target,
                touches: touches,
                eventType: eventType,
                pointerType: pointerType,
                srcEvent: ev,

                /**
                 * prevent the browser default actions
                 * mostly used to disable scrolling of the browser
                 */
                preventDefault: function() {
                    var srcEvent = this.srcEvent;
                    srcEvent.preventManipulation && srcEvent.preventManipulation();
                    srcEvent.preventDefault && srcEvent.preventDefault();
                },

                /**
                 * stop bubbling the event up to its parents
                 */
                stopPropagation: function() {
                    this.srcEvent.stopPropagation();
                },

                /**
                 * immediately stop gesture detection
                 * might be useful after a swipe was detected
                 * @return {*}
                 */
                stopDetect: function() {
                    return Detection.stopDetect();
                }
            };
        }
    };


    /**
     * @module hammer
     *
     * @class PointerEvent
     * @static
     */
    var PointerEvent = Hammer.PointerEvent = {
        /**
         * holds all pointers, by `identifier`
         * @property pointers
         * @type {Object}
         */
        pointers: {},

        /**
         * get the pointers as an array
         * @method getTouchList
         * @return {Array} touchlist
         */
        getTouchList: function getTouchList() {
            var touchlist = [];
            // we can use forEach since pointerEvents only is in IE10
            Utils.each(this.pointers, function(pointer) {
                touchlist.push(pointer);
            });
            return touchlist;
        },

        /**
         * update the position of a pointer
         * @method updatePointer
         * @param {String} eventType matches `EVENT_START|MOVE|END`
         * @param {Object} pointerEvent
         */
        updatePointer: function updatePointer(eventType, pointerEvent) {
            if(eventType == EVENT_END || (eventType != EVENT_END && pointerEvent.buttons !== 1)) {
                delete this.pointers[pointerEvent.pointerId];
            } else {
                pointerEvent.identifier = pointerEvent.pointerId;
                this.pointers[pointerEvent.pointerId] = pointerEvent;
            }
        },

        /**
         * check if ev matches pointertype
         * @method matchType
         * @param {String} pointerType matches `POINTER_MOUSE|TOUCH|PEN`
         * @param {PointerEvent} ev
         */
        matchType: function matchType(pointerType, ev) {
            if(!ev.pointerType) {
                return false;
            }

            var pt = ev.pointerType,
                types = {};

            types[POINTER_MOUSE] = (pt === (ev.MSPOINTER_TYPE_MOUSE || POINTER_MOUSE));
            types[POINTER_TOUCH] = (pt === (ev.MSPOINTER_TYPE_TOUCH || POINTER_TOUCH));
            types[POINTER_PEN] = (pt === (ev.MSPOINTER_TYPE_PEN || POINTER_PEN));
            return types[pointerType];
        },

        /**
         * reset the stored pointers
         * @method reset
         */
        reset: function resetList() {
            this.pointers = {};
        }
    };


    /**
     * @module hammer
     *
     * @class Detection
     * @static
     */
    var Detection = Hammer.detection = {
        // contains all registred Hammer.gestures in the correct order
        gestures: [],

        // data of the current Hammer.gesture detection session
        current: null,

        // the previous Hammer.gesture session data
        // is a full clone of the previous gesture.current object
        previous: null,

        // when this becomes true, no gestures are fired
        stopped: false,

        /**
         * start Hammer.gesture detection
         * @method startDetect
         * @param {Hammer.Instance} inst
         * @param {Object} eventData
         */
        startDetect: function startDetect(inst, eventData) {
            // already busy with a Hammer.gesture detection on an element
            if(this.current) {
                return;
            }

            this.stopped = false;

            // holds current session
            this.current = {
                inst: inst, // reference to HammerInstance we're working for
                startEvent: Utils.extend({}, eventData), // start eventData for distances, timing etc
                lastEvent: false, // last eventData
                lastCalcEvent: false, // last eventData for calculations.
                futureCalcEvent: false, // last eventData for calculations.
                lastCalcData: {}, // last lastCalcData
                name: '' // current gesture we're in/detected, can be 'tap', 'hold' etc
            };

            this.detect(eventData);
        },

        /**
         * Hammer.gesture detection
         * @method detect
         * @param {Object} eventData
         * @return {any}
         */
        detect: function detect(eventData) {
            if(!this.current || this.stopped) {
                return;
            }

            // extend event data with calculations about scale, distance etc
            eventData = this.extendEventData(eventData);

            // hammer instance and instance options
            var inst = this.current.inst,
                instOptions = inst.options;

            // call Hammer.gesture handlers
            Utils.each(this.gestures, function triggerGesture(gesture) {
                // only when the instance options have enabled this gesture
                if(!this.stopped && inst.enabled && instOptions[gesture.name]) {
                    gesture.handler.call(gesture, eventData, inst);
                }
            }, this);

            // store as previous event event
            if(this.current) {
                this.current.lastEvent = eventData;
            }

            if(eventData.eventType == EVENT_END) {
                this.stopDetect();
            }

            return eventData;
        },

        /**
         * clear the Hammer.gesture vars
         * this is called on endDetect, but can also be used when a final Hammer.gesture has been detected
         * to stop other Hammer.gestures from being fired
         * @method stopDetect
         */
        stopDetect: function stopDetect() {
            // clone current data to the store as the previous gesture
            // used for the double tap gesture, since this is an other gesture detect session
            this.previous = Utils.extend({}, this.current);

            // reset the current
            this.current = null;
            this.stopped = true;
        },

        /**
         * calculate velocity, angle and direction
         * @method getVelocityData
         * @param {Object} ev
         * @param {Object} center
         * @param {Number} deltaTime
         * @param {Number} deltaX
         * @param {Number} deltaY
         */
        getCalculatedData: function getCalculatedData(ev, center, deltaTime, deltaX, deltaY) {
            var cur = this.current,
                recalc = false,
                calcEv = cur.lastCalcEvent,
                calcData = cur.lastCalcData;

            if(calcEv && ev.timeStamp - calcEv.timeStamp > Hammer.CALCULATE_INTERVAL) {
                center = calcEv.center;
                deltaTime = ev.timeStamp - calcEv.timeStamp;
                deltaX = ev.center.clientX - calcEv.center.clientX;
                deltaY = ev.center.clientY - calcEv.center.clientY;
                recalc = true;
            }

            if(ev.eventType == EVENT_TOUCH || ev.eventType == EVENT_RELEASE) {
                cur.futureCalcEvent = ev;
            }

            if(!cur.lastCalcEvent || recalc) {
                calcData.velocity = Utils.getVelocity(deltaTime, deltaX, deltaY);
                calcData.angle = Utils.getAngle(center, ev.center);
                calcData.direction = Utils.getDirection(center, ev.center);

                cur.lastCalcEvent = cur.futureCalcEvent || ev;
                cur.futureCalcEvent = ev;
            }

            ev.velocityX = calcData.velocity.x;
            ev.velocityY = calcData.velocity.y;
            ev.interimAngle = calcData.angle;
            ev.interimDirection = calcData.direction;
        },

        /**
         * extend eventData for Hammer.gestures
         * @method extendEventData
         * @param {Object} ev
         * @return {Object} ev
         */
        extendEventData: function extendEventData(ev) {
            var cur = this.current,
                startEv = cur.startEvent,
                lastEv = cur.lastEvent || startEv;

            // update the start touchlist to calculate the scale/rotation
            if(ev.eventType == EVENT_TOUCH || ev.eventType == EVENT_RELEASE) {
                startEv.touches = [];
                Utils.each(ev.touches, function(touch) {
                    startEv.touches.push({
                        clientX: touch.clientX,
                        clientY: touch.clientY
                    });
                });
            }

            var deltaTime = ev.timeStamp - startEv.timeStamp,
                deltaX = ev.center.clientX - startEv.center.clientX,
                deltaY = ev.center.clientY - startEv.center.clientY;

            this.getCalculatedData(ev, lastEv.center, deltaTime, deltaX, deltaY);

            Utils.extend(ev, {
                startEvent: startEv,

                deltaTime: deltaTime,
                deltaX: deltaX,
                deltaY: deltaY,

                distance: Utils.getDistance(startEv.center, ev.center),
                angle: Utils.getAngle(startEv.center, ev.center),
                direction: Utils.getDirection(startEv.center, ev.center),
                scale: Utils.getScale(startEv.touches, ev.touches),
                rotation: Utils.getRotation(startEv.touches, ev.touches)
            });

            return ev;
        },

        /**
         * register new gesture
         * @method register
         * @param {Object} gesture object, see `gestures/` for documentation
         * @return {Array} gestures
         */
        register: function register(gesture) {
            // add an enable gesture options if there is no given
            var options = gesture.defaults || {};
            if(options[gesture.name] === undefined) {
                options[gesture.name] = true;
            }

            // extend Hammer default options with the Hammer.gesture options
            Utils.extend(Hammer.defaults, options, true);

            // set its index
            gesture.index = gesture.index || 1000;

            // add Hammer.gesture to the list
            this.gestures.push(gesture);

            // sort the list by index
            this.gestures.sort(function(a, b) {
                if(a.index < b.index) {
                    return -1;
                }
                if(a.index > b.index) {
                    return 1;
                }
                return 0;
            });

            return this.gestures;
        }
    };


    /**
     * @module gestures
     */
    /**
     * Move with x fingers (default 1) around on the page.
     * Preventing the default browser behavior is a good way to improve feel and working.
     * ````
     *  hammertime.on("drag", function(ev) {
     *    console.log(ev);
     *    ev.gesture.preventDefault();
     *  });
     * ````
     *
     * @class Drag
     * @static
     */
    /**
     * @event drag
     * @param {Object} ev
     */
    /**
     * @event dragstart
     * @param {Object} ev
     */
    /**
     * @event dragend
     * @param {Object} ev
     */
    /**
     * @event drapleft
     * @param {Object} ev
     */
    /**
     * @event dragright
     * @param {Object} ev
     */
    /**
     * @event dragup
     * @param {Object} ev
     */
    /**
     * @event dragdown
     * @param {Object} ev
     */

    /**
     * @param {String} name
     */
    (function(name) {
        var triggered = false;

        function dragGesture(ev, inst) {
            var cur = Detection.current;

            // max touches
            if(inst.options.dragMaxTouches > 0 &&
                ev.touches.length > inst.options.dragMaxTouches) {
                return;
            }

            switch(ev.eventType) {
                case EVENT_START:
                    triggered = false;
                    break;

                case EVENT_MOVE:
                    // when the distance we moved is too small we skip this gesture
                    // or we can be already in dragging
                    if(ev.distance < inst.options.dragMinDistance &&
                        cur.name != name) {
                        return;
                    }

                    var startCenter = cur.startEvent.center;

                    // we are dragging!
                    if(cur.name != name) {
                        cur.name = name;
                        if(inst.options.dragDistanceCorrection && ev.distance > 0) {
                            // When a drag is triggered, set the event center to dragMinDistance pixels from the original event center.
                            // Without this correction, the dragged distance would jumpstart at dragMinDistance pixels instead of at 0.
                            // It might be useful to save the original start point somewhere
                            var factor = Math.abs(inst.options.dragMinDistance / ev.distance);
                            startCenter.pageX += ev.deltaX * factor;
                            startCenter.pageY += ev.deltaY * factor;
                            startCenter.clientX += ev.deltaX * factor;
                            startCenter.clientY += ev.deltaY * factor;

                            // recalculate event data using new start point
                            ev = Detection.extendEventData(ev);
                        }
                    }

                    // lock drag to axis?
                    if(cur.lastEvent.dragLockToAxis ||
                        ( inst.options.dragLockToAxis &&
                            inst.options.dragLockMinDistance <= ev.distance
                            )) {
                        ev.dragLockToAxis = true;
                    }

                    // keep direction on the axis that the drag gesture started on
                    var lastDirection = cur.lastEvent.direction;
                    if(ev.dragLockToAxis && lastDirection !== ev.direction) {
                        if(Utils.isVertical(lastDirection)) {
                            ev.direction = (ev.deltaY < 0) ? DIRECTION_UP : DIRECTION_DOWN;
                        } else {
                            ev.direction = (ev.deltaX < 0) ? DIRECTION_LEFT : DIRECTION_RIGHT;
                        }
                    }

                    // first time, trigger dragstart event
                    if(!triggered) {
                        inst.trigger(name + 'start', ev);
                        triggered = true;
                    }

                    // trigger events
                    inst.trigger(name, ev);
                    inst.trigger(name + ev.direction, ev);

                    var isVertical = Utils.isVertical(ev.direction);

                    // block the browser events
                    if((inst.options.dragBlockVertical && isVertical) ||
                        (inst.options.dragBlockHorizontal && !isVertical)) {
                        ev.preventDefault();
                    }
                    break;

                case EVENT_RELEASE:
                    if(triggered && ev.changedLength <= inst.options.dragMaxTouches) {
                        inst.trigger(name + 'end', ev);
                        triggered = false;
                    }
                    break;

                case EVENT_END:
                    triggered = false;
                    break;
            }
        }

        Hammer.gestures.Drag = {
            name: name,
            index: 50,
            handler: dragGesture,
            defaults: {
                /**
                 * minimal movement that have to be made before the drag event gets triggered
                 * @property dragMinDistance
                 * @type {Number}
                 * @default 10
                 */
                dragMinDistance: 10,

                /**
                 * Set dragDistanceCorrection to true to make the starting point of the drag
                 * be calculated from where the drag was triggered, not from where the touch started.
                 * Useful to avoid a jerk-starting drag, which can make fine-adjustments
                 * through dragging difficult, and be visually unappealing.
                 * @property dragDistanceCorrection
                 * @type {Boolean}
                 * @default true
                 */
                dragDistanceCorrection: true,

                /**
                 * set 0 for unlimited, but this can conflict with transform
                 * @property dragMaxTouches
                 * @type {Number}
                 * @default 1
                 */
                dragMaxTouches: 1,

                /**
                 * prevent default browser behavior when dragging occurs
                 * be careful with it, it makes the element a blocking element
                 * when you are using the drag gesture, it is a good practice to set this true
                 * @property dragBlockHorizontal
                 * @type {Boolean}
                 * @default false
                 */
                dragBlockHorizontal: false,

                /**
                 * same as `dragBlockHorizontal`, but for vertical movement
                 * @property dragBlockVertical
                 * @type {Boolean}
                 * @default false
                 */
                dragBlockVertical: false,

                /**
                 * dragLockToAxis keeps the drag gesture on the axis that it started on,
                 * It disallows vertical directions if the initial direction was horizontal, and vice versa.
                 * @property dragLockToAxis
                 * @type {Boolean}
                 * @default false
                 */
                dragLockToAxis: false,

                /**
                 * drag lock only kicks in when distance > dragLockMinDistance
                 * This way, locking occurs only when the distance has become large enough to reliably determine the direction
                 * @property dragLockMinDistance
                 * @type {Number}
                 * @default 25
                 */
                dragLockMinDistance: 25
            }
        };
    })('drag');

    /**
     * @module gestures
     */
    /**
     * trigger a simple gesture event, so you can do anything in your handler.
     * only usable if you know what your doing...
     *
     * @class Gesture
     * @static
     */
    /**
     * @event gesture
     * @param {Object} ev
     */
    Hammer.gestures.Gesture = {
        name: 'gesture',
        index: 1337,
        handler: function releaseGesture(ev, inst) {
            inst.trigger(this.name, ev);
        }
    };

    /**
     * @module gestures
     */
    /**
     * Touch stays at the same place for x time
     *
     * @class Hold
     * @static
     */
    /**
     * @event hold
     * @param {Object} ev
     */

    /**
     * @param {String} name
     */
    (function(name) {
        var timer;

        function holdGesture(ev, inst) {
            var options = inst.options,
                current = Detection.current;

            switch(ev.eventType) {
                case EVENT_START:
                    clearTimeout(timer);

                    // set the gesture so we can check in the timeout if it still is
                    current.name = name;

                    // set timer and if after the timeout it still is hold,
                    // we trigger the hold event
                    timer = setTimeout(function() {
                        if(current && current.name == name) {
                            inst.trigger(name, ev);
                        }
                    }, options.holdTimeout);
                    break;

                case EVENT_MOVE:
                    if(ev.distance > options.holdThreshold) {
                        clearTimeout(timer);
                    }
                    break;

                case EVENT_RELEASE:
                    clearTimeout(timer);
                    break;
            }
        }

        Hammer.gestures.Hold = {
            name: name,
            index: 10,
            defaults: {
                /**
                 * @property holdTimeout
                 * @type {Number}
                 * @default 500
                 */
                holdTimeout: 500,

                /**
                 * movement allowed while holding
                 * @property holdThreshold
                 * @type {Number}
                 * @default 2
                 */
                holdThreshold: 2
            },
            handler: holdGesture
        };
    })('hold');

    /**
     * @module gestures
     */
    /**
     * when a touch is being released from the page
     *
     * @class Release
     * @static
     */
    /**
     * @event release
     * @param {Object} ev
     */
    Hammer.gestures.Release = {
        name: 'release',
        index: Infinity,
        handler: function releaseGesture(ev, inst) {
            if(ev.eventType == EVENT_RELEASE) {
                inst.trigger(this.name, ev);
            }
        }
    };

    /**
     * @module gestures
     */
    /**
     * triggers swipe events when the end velocity is above the threshold
     * for best usage, set `preventDefault` (on the drag gesture) to `true`
     * ````
     *  hammertime.on("dragleft swipeleft", function(ev) {
     *    console.log(ev);
     *    ev.gesture.preventDefault();
     *  });
     * ````
     *
     * @class Swipe
     * @static
     */
    /**
     * @event swipe
     * @param {Object} ev
     */
    /**
     * @event swipeleft
     * @param {Object} ev
     */
    /**
     * @event swiperight
     * @param {Object} ev
     */
    /**
     * @event swipeup
     * @param {Object} ev
     */
    /**
     * @event swipedown
     * @param {Object} ev
     */
    Hammer.gestures.Swipe = {
        name: 'swipe',
        index: 40,
        defaults: {
            /**
             * @property swipeMinTouches
             * @type {Number}
             * @default 1
             */
            swipeMinTouches: 1,

            /**
             * @property swipeMaxTouches
             * @type {Number}
             * @default 1
             */
            swipeMaxTouches: 1,

            /**
             * horizontal swipe velocity
             * @property swipeVelocityX
             * @type {Number}
             * @default 0.6
             */
            swipeVelocityX: 0.6,

            /**
             * vertical swipe velocity
             * @property swipeVelocityY
             * @type {Number}
             * @default 0.6
             */
            swipeVelocityY: 0.6
        },

        handler: function swipeGesture(ev, inst) {
            if(ev.eventType == EVENT_RELEASE) {
                var touches = ev.touches.length,
                    options = inst.options;

                // max touches
                if(touches < options.swipeMinTouches ||
                    touches > options.swipeMaxTouches) {
                    return;
                }

                // when the distance we moved is too small we skip this gesture
                // or we can be already in dragging
                if(ev.velocityX > options.swipeVelocityX ||
                    ev.velocityY > options.swipeVelocityY) {
                    // trigger swipe events
                    inst.trigger(this.name, ev);
                    inst.trigger(this.name + ev.direction, ev);
                }
            }
        }
    };

    /**
     * @module gestures
     */
    /**
     * Single tap and a double tap on a place
     *
     * @class Tap
     * @static
     */
    /**
     * @event tap
     * @param {Object} ev
     */
    /**
     * @event doubletap
     * @param {Object} ev
     */

    /**
     * @param {String} name
     */
    (function(name) {
        var hasMoved = false;

        function tapGesture(ev, inst) {
            var options = inst.options,
                current = Detection.current,
                prev = Detection.previous,
                sincePrev,
                didDoubleTap;

            switch(ev.eventType) {
                case EVENT_START:
                    hasMoved = false;
                    break;

                case EVENT_MOVE:
                    hasMoved = hasMoved || (ev.distance > options.tapMaxDistance);
                    break;

                case EVENT_END:
                    if(!Utils.inStr(ev.srcEvent.type, 'cancel') && ev.deltaTime < options.tapMaxTime && !hasMoved) {
                        // previous gesture, for the double tap since these are two different gesture detections
                        sincePrev = prev && prev.lastEvent && ev.timeStamp - prev.lastEvent.timeStamp;
                        didDoubleTap = false;

                        // check if double tap
                        if(prev && prev.name == name &&
                            (sincePrev && sincePrev < options.doubleTapInterval) &&
                            ev.distance < options.doubleTapDistance) {
                            inst.trigger('doubletap', ev);
                            didDoubleTap = true;
                        }

                        // do a single tap
                        if(!didDoubleTap || options.tapAlways) {
                            current.name = name;
                            inst.trigger(current.name, ev);
                        }
                    }
                    break;
            }
        }

        Hammer.gestures.Tap = {
            name: name,
            index: 100,
            handler: tapGesture,
            defaults: {
                /**
                 * max time of a tap, this is for the slow tappers
                 * @property tapMaxTime
                 * @type {Number}
                 * @default 250
                 */
                tapMaxTime: 250,

                /**
                 * max distance of movement of a tap, this is for the slow tappers
                 * @property tapMaxDistance
                 * @type {Number}
                 * @default 10
                 */
                tapMaxDistance: 10,

                /**
                 * always trigger the `tap` event, even while double-tapping
                 * @property tapAlways
                 * @type {Boolean}
                 * @default true
                 */
                tapAlways: true,

                /**
                 * max distance between two taps
                 * @property doubleTapDistance
                 * @type {Number}
                 * @default 20
                 */
                doubleTapDistance: 20,

                /**
                 * max time between two taps
                 * @property doubleTapInterval
                 * @type {Number}
                 * @default 300
                 */
                doubleTapInterval: 300
            }
        };
    })('tap');

    /**
     * @module gestures
     */
    /**
     * when a touch is being touched at the page
     *
     * @class Touch
     * @static
     */
    /**
     * @event touch
     * @param {Object} ev
     */
    Hammer.gestures.Touch = {
        name: 'touch',
        index: -Infinity,
        defaults: {
            /**
             * call preventDefault at touchstart, and makes the element blocking by disabling the scrolling of the page,
             * but it improves gestures like transforming and dragging.
             * be careful with using this, it can be very annoying for users to be stuck on the page
             * @property preventDefault
             * @type {Boolean}
             * @default false
             */
            preventDefault: false,

            /**
             * disable mouse events, so only touch (or pen!) input triggers events
             * @property preventMouse
             * @type {Boolean}
             * @default false
             */
            preventMouse: false
        },
        handler: function touchGesture(ev, inst) {
            if(inst.options.preventMouse && ev.pointerType == POINTER_MOUSE) {
                ev.stopDetect();
                return;
            }

            if(inst.options.preventDefault) {
                if( ! $(ev.target).hasClass('eb-link') ) {
                    ev.preventDefault();
                }
            }

            if(ev.eventType == EVENT_TOUCH) {
                inst.trigger('touch', ev);
            }
        }
    };

    /**
     * @module gestures
     */
    /**
     * User want to scale or rotate with 2 fingers
     * Preventing the default browser behavior is a good way to improve feel and working. This can be done with the
     * `preventDefault` option.
     *
     * @class Transform
     * @static
     */
    /**
     * @event transform
     * @param {Object} ev
     */
    /**
     * @event transformstart
     * @param {Object} ev
     */
    /**
     * @event transformend
     * @param {Object} ev
     */
    /**
     * @event pinchin
     * @param {Object} ev
     */
    /**
     * @event pinchout
     * @param {Object} ev
     */
    /**
     * @event rotate
     * @param {Object} ev
     */

    /**
     * @param {String} name
     */
    (function(name) {
        var triggered = false;

        function transformGesture(ev, inst) {
            switch(ev.eventType) {
                case EVENT_START:
                    triggered = false;
                    break;

                case EVENT_MOVE:
                    // at least multitouch
                    if(ev.touches.length < 2) {
                        return;
                    }

                    var scaleThreshold = Math.abs(1 - ev.scale);
                    var rotationThreshold = Math.abs(ev.rotation);

                    // when the distance we moved is too small we skip this gesture
                    // or we can be already in dragging
                    if(scaleThreshold < inst.options.transformMinScale &&
                        rotationThreshold < inst.options.transformMinRotation) {
                        return;
                    }

                    // we are transforming!
                    Detection.current.name = name;

                    // first time, trigger dragstart event
                    if(!triggered) {
                        inst.trigger(name + 'start', ev);
                        triggered = true;
                    }

                    inst.trigger(name, ev); // basic transform event

                    // trigger rotate event
                    if(rotationThreshold > inst.options.transformMinRotation) {
                        inst.trigger('rotate', ev);
                    }

                    // trigger pinch event
                    if(scaleThreshold > inst.options.transformMinScale) {
                        inst.trigger('pinch', ev);
                        inst.trigger('pinch' + (ev.scale < 1 ? 'in' : 'out'), ev);
                    }
                    break;

                case EVENT_RELEASE:
                    if(triggered && ev.changedLength < 2) {
                        inst.trigger(name + 'end', ev);
                        triggered = false;
                    }
                    break;
            }
        }

        Hammer.gestures.Transform = {
            name: name,
            index: 45,
            defaults: {
                /**
                 * minimal scale factor, no scale is 1, zoomin is to 0 and zoomout until higher then 1
                 * @property transformMinScale
                 * @type {Number}
                 * @default 0.01
                 */
                transformMinScale: 0.01,

                /**
                 * rotation in degrees
                 * @property transformMinRotation
                 * @type {Number}
                 * @default 1
                 */
                transformMinRotation: 1
            },

            handler: transformGesture
        };
    })('transform');

    window.Hammer = Hammer;

    if(typeof module !== 'undefined' && module.exports) {
        module.exports = Hammer;
    }

    function setupPlugin(Hammer, $) {
        // provide polyfill for Date.now()
        // browser support: http://kangax.github.io/es5-compat-table/#Date.now
        if(!Date.now) {
            Date.now = function now() {
                return new Date().getTime();
            };
        }

        /**
         * the methods on/off are called by the instance, but with the jquery plugin
         * we use the jquery event methods instead.
         * @this    {Hammer.Instance}
         * @return  {jQuery}
         */
        Hammer.utils.each(['on', 'off'], function(method) {
            Hammer.utils[method] = function(element, type, handler) {
                $(element)[method](type, function($ev) {
                    // append the jquery fixed properties/methods
                    var data = $.extend({}, $ev.originalEvent, $ev);
                    if(data.button === undefined) {
                        data.button = $ev.which - 1;
                    }
                    handler.call(this, data);
                });
            };
        });

        /**
         * trigger events
         * this is called by the gestures to trigger an event like 'tap'
         * @this    {Hammer.Instance}
         * @param   {String}    gesture
         * @param   {Object}    eventData
         * @return  {jQuery}
         */
        Hammer.Instance.prototype.trigger = function(gesture, eventData) {
            var el = $(this.element);
            if(el.has(eventData.target).length) {
                el = $(eventData.target);
            }

            return el.trigger({
                type: gesture,
                gesture: eventData
            });
        };

        /**
         * jQuery plugin
         * create instance of Hammer and watch for gestures,
         * and when called again you can change the options
         * @param   {Object}    [options={}]
         * @return  {jQuery}
         */
        $.fn.hammer = function(options) {
            return this.each(function() {
                var el = $(this);
                var inst = el.data('hammer');

                // start new hammer instance
                if(!inst) {
                    el.data('hammer', new Hammer(this, options || {}));
                    // change the options
                } else if(inst && options) {
                    Hammer.utils.extend(inst.options, options);
                }
            });
        };
    }


    // AMD
    if(typeof define == 'function' && define.amd) {
        define(['jquery'], function($) {
            return setupPlugin(window.Hammer, $);
        });
    } else {
        setupPlugin(window.Hammer, window.jQuery || window.Zepto);
    }

    })(window);
    /*! Copyright (c) 2013 Brandon Aaron (http://brandon.aaron.sh)
     * Licensed under the MIT License (LICENSE.txt).
     *
     * Version: 3.1.11
     *
     * Requires: jQuery 1.2.2+
     */
    !function(a){"function"==typeof define&&define.amd?define(["jquery"],a):"object"==typeof exports?module.exports=a:a(jQuery)}(function(a){function b(b){var g=b||window.event,h=i.call(arguments,1),j=0,l=0,m=0,n=0,o=0,p=0;if(b=a.event.fix(g),b.type="mousewheel","detail"in g&&(m=-1*g.detail),"wheelDelta"in g&&(m=g.wheelDelta),"wheelDeltaY"in g&&(m=g.wheelDeltaY),"wheelDeltaX"in g&&(l=-1*g.wheelDeltaX),"axis"in g&&g.axis===g.HORIZONTAL_AXIS&&(l=-1*m,m=0),j=0===m?l:m,"deltaY"in g&&(m=-1*g.deltaY,j=m),"deltaX"in g&&(l=g.deltaX,0===m&&(j=-1*l)),0!==m||0!==l){if(1===g.deltaMode){var q=a.data(this,"mousewheel-line-height");j*=q,m*=q,l*=q}else if(2===g.deltaMode){var r=a.data(this,"mousewheel-page-height");j*=r,m*=r,l*=r}if(n=Math.max(Math.abs(m),Math.abs(l)),(!f||f>n)&&(f=n,d(g,n)&&(f/=40)),d(g,n)&&(j/=40,l/=40,m/=40),j=Math[j>=1?"floor":"ceil"](j/f),l=Math[l>=1?"floor":"ceil"](l/f),m=Math[m>=1?"floor":"ceil"](m/f),k.settings.normalizeOffset&&this.getBoundingClientRect){var s=this.getBoundingClientRect();o=b.clientX-s.left,p=b.clientY-s.top}return b.deltaX=l,b.deltaY=m,b.deltaFactor=f,b.offsetX=o,b.offsetY=p,b.deltaMode=0,h.unshift(b,j,l,m),e&&clearTimeout(e),e=setTimeout(c,200),(a.event.dispatch||a.event.handle).apply(this,h)}}function c(){f=null}function d(a,b){return k.settings.adjustOldDeltas&&"mousewheel"===a.type&&b%120===0}var e,f,g=["wheel","mousewheel","DOMMouseScroll","MozMousePixelScroll"],h="onwheel"in document||document.documentMode>=9?["wheel"]:["mousewheel","DomMouseScroll","MozMousePixelScroll"],i=Array.prototype.slice;if(a.event.fixHooks)for(var j=g.length;j;)a.event.fixHooks[g[--j]]=a.event.mouseHooks;var k=a.event.special.mousewheel={version:"3.1.11",setup:function(){if(this.addEventListener)for(var c=h.length;c;)this.addEventListener(h[--c],b,!1);else this.onmousewheel=b;a.data(this,"mousewheel-line-height",k.getLineHeight(this)),a.data(this,"mousewheel-page-height",k.getPageHeight(this))},teardown:function(){if(this.removeEventListener)for(var c=h.length;c;)this.removeEventListener(h[--c],b,!1);else this.onmousewheel=null;a.removeData(this,"mousewheel-line-height"),a.removeData(this,"mousewheel-page-height")},getLineHeight:function(b){var c=a(b)["offsetParent"in a.fn?"offsetParent":"parent"]();return c.length||(c=a("body")),parseInt(c.css("fontSize"),10)},getPageHeight:function(b){return a(b).height()},settings:{adjustOldDeltas:!0,normalizeOffset:!0}};a.fn.extend({mousewheel:function(a){return a?this.bind("mousewheel",a):this.trigger("mousewheel")},unmousewheel:function(a){return this.unbind("mousewheel",a)}})});
    // Mega Image Viewer v2.5 - jQuery image viewer plugin - converting <div> element to an animated image viewer
    // (c) 2012 lhp - http://codecanyon.net/user/lhp

    /*
     * ----------------------------------------------------------------------------
     * settings:
     * viewportWidth                string (default: '100%'; accepted: string; Defines width of the area in which image will be displayed inside the outer div (myDiv). Size can be given in pixels, ems, percentages.)
     * viewportHeight               string (default: '100%'; accepted: string; Defines height of the area in which image will be displayed inside the outer div (myDiv). Size can be given in pixels, ems, percentages.)
     * fitToViewportShortSide       boolean (default: false; accepted: true, false; Shorter side of the displayed object will fit the viewport. )
     * contentSizeOver100           boolean (default: false; accepted: true, false; If the viewport size (width and height) is greater than the size of the displayed object, allow the object scaled over 100% to fit the viewport (zoom is disabled). )
     * startScale                   number (default: 1; accepted: 0...1; Defines start scale.)
     * startX                       number (default: 0; accepted: integer; Defines start coordinate x in px, in the display object frame of reference, which will be moved to the center of the viewport, if it is possible.)
     * startY                       number (default: 0; accepted: integer; Defines start coordinate y in px, in the display object frame of reference, which will be moved to the center of the viewport, if it is possible.)
     * animTime                     number (default: 500; accepted: integer; Defines duration in ms of the scale and position animations.)
     * draggInertia                 number (default: 10; accepted: integer; Defines inertia after dragging.)
     * zoomLevel                    number (default: 1; accepted: 0...; Set max zoom level. )
     * zoomStep                     number (default: 0.1; accepted: 0...1; Set zooming step. )
     * contentUrl                   string (default: ''; accepted: string; Defines a path for an image source. This param is optional. Instead you can use the HTML image tag (see DOC -> STEP 2B - ACTIVATE THE PLUGIN (IMAGE SOURCE FROM HTML)).)
     * intNavEnable                 boolean (default: true; accepted: true, false; Defines the navigation bar enabled/disabled. )
     * intNavPos                    string (default: 'T'; accepted: 'TL', 'T', 'TR', 'L', 'R', 'BL', 'B', 'BR'; Defines the navigation bar position. )
     * intNavAutoHide               boolean (default: false; accepted: true, false; Defines the navigation bar autohide. )
     * intNavMoveDownBtt            boolean (default: true; accepted: true, false; Defines button visibility 'move down' on the navigation bar. )
     * intNavMoveUpBtt              boolean (default: true; accepted: true, false; Defines button visibility 'move up' on the navigation bar. )
     * intNavMoveRightBtt           boolean (default: true; accepted: true, false; Defines button visibility 'move right' on the navigation bar. )
     * intNavMoveLeftBtt            boolean (default: true; accepted: true, false; Defines button visibility 'move left' on the navigation bar. )
     * intNavZoomBtt                boolean (default: true; accepted: true, false; Defines button visibility 'zoom' on the navigation bar. )
     * intNavUnzoomBtt              boolean (default: true; accepted: true, false; Defines button visibility 'unzoom' on the navigation bar. )
     * intNavFitToViewportBtt       boolean (default: true; accepted: true, false; Defines button visibility 'fit to viewport' on the navigation bar. )
     * intNavFullSizeBtt            boolean (default: true; accepted: true, false; Defines button visibility 'full size' on the navigation bar. )
     * intNavBttSizeRation          number (default: 1; accepted: integer; Defines button size. )
     * mapEnable                    boolean (default: true; accepted: true, false; Displays the map palette to quickly change the view using a thumbnails. )
     * mapThumb                     string (default: null; accepted: string; Defines a path for an thumbnail source used in map palette. )
     * mapPos                       string (default: 'BL'; accepted: 'TL', 'T', 'TR', 'L', 'R', 'BL', 'B', 'BR'; Defines the map palette position. )
     * popupShowAction              string (default: 'rollover'; accepted: 'click', 'rollover'; Defines 'popup' window opening action. )
     * testMode                     boolean (default: false; accepted: true, false; Displays coordinates of the cursor. )
     * ----------------------------------------------------------------------------
     */
     
    (function ($) {
        
        var pubMet, constSett, defaultSett;
        
        constSett = {
            'dragSmooth' : 8
        };
        
        defaultSett = {
            'viewportWidth' : '100%',
            'viewportHeight' : '100%',
            'fitToViewportShortSide' : false,  
            'contentSizeOver100' : false,
            'loadingBgColor' : '#ffffff',
            'startScale' : 1,
            'startX' : 0,
            'startY' : 0,
            'animTime' : 500,
            'draggInertia' : 10,
            'zoomLevel' : 1,
            'zoomStep' : 0.1,
            'contentUrl' : '',
            'intNavEnable' : false,
            'intNavPos' : 'T',
            'intNavAutoHide' : false,
            'intNavMoveDownBtt' : false,
            'intNavMoveUpBtt' : false,
            'intNavMoveRightBtt' : false,
            'intNavMoveLeftBtt' : false,
            'intNavZoomBtt' : false,
            'intNavUnzoomBtt' : false,
            'intNavFitToViewportBtt' : false,
            'intNavFullSizeBtt' : false,
            'intNavBttSizeRation' : 1,
            'mapEnable' : false,
            'mapThumb' : null,
            'mapPos' : 'BL',
            'popupShowAction' : 'rollover',
            'testMode' : false
        };

        pubMet = {
            init : function (options, markersContainer) {
                
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV'), interImgs = $t.find('img'), sett = {};
                    $.extend(sett, defaultSett, options);
                    $.extend(sett, constSett);
                    
                    if (!data) {
                        
                        if(sett.draggInertia < 0) {
                            sett.draggInertia = 0;
                        }
                        
                        sett.animTime = parseInt(sett.animTime);
                        if(sett.animTime < 0) {
                            sett.animTime = 0;
                        }
                        
                        /*img tag*/
                        if(interImgs.length > 0) {
                            sett.contentUrl = interImgs[0].src;
                            interImgs.remove();
                        }
                        
                        $t.data('lhpMIV', {});
                        $t.data('lhpMIV').interImgsTmp = interImgs;
                        $t.data('lhpMIV').lc = new LocationChanger(sett, $t, markersContainer);
                    }
                });
            },
            /*
            * Sets the position and size of the displayed object. The second parameter is optional - if empty, the size remains unchanged.
            * @param {integer} x Coordinate x in px, in the display object frame of reference, which will be moved to the center of the viewport (if it is possible).
            * @param {integer} y Coordinate y in px, in the display object frame of reference, which will be moved to the center of the viewport (if it is possible).
            * @param {number} scale The size to which the display object will be scaled (if it is possible); optional.
            * @param {boolean} noAnim Animations disabled; optional.
            * @return {Object} Returns jQuery object.
            */
            setPosition : function (x, y, scale, noAnim) {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.setProperties(x, y, scale, noAnim);
                    }
                });
            },
            /*
            * Initializes the movement of the display object to the top, to the boundary of the viewport or untill the moveStop method is called.
            * @return {Object} Returns jQuery object.
            */
            moveUp : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.beginDirectMove('U');
                    }
                });
            },
            /*
            * Initializes the movement of the display object to the bottom, to the boundary of the viewport or untill the moveStop method is called.
            * @return {Object} Returns jQuery object.
            */
            moveDown : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.beginDirectMove('D');
                    }
                });
            },
            /*
            * Initializes the movement of the display object to the left, to the boundary of the viewport or untill the moveStop method is called.
            * @return {Object} Returns jQuery object.
            */
            moveLeft : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.beginDirectMove('L');
                    }
                });
            },
            /*
            * Initializes the movement of the display object to the right, to the boundary of the viewport or untill the moveStop method is called.
            * @return {Object} Returns jQuery object.
            */
            moveRight : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.beginDirectMove('R');
                    }
                });
            },
            /*
            * Stops the movement of the display object.
            * @return {Object} Returns jQuery object.
            */
            moveStop : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.stopDirectMoving();
                    }
                });
            },
            /*
            * Initializes the zooming of the display object up to 100% or untill the zoomStop method is called.
            * @return {Object} Returns jQuery object.
            */
            zoom : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.beginZooming('Z');
                    }
                });
            },
            /*
            * Initializes the unzooming of the display object up to the viewport's size or untill the zoomStop method is called.
            * @return {Object} Returns jQuery object.
            */
            unzoom : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.beginZooming('U');
                    }
                });
            },
            /*
            * Stops the zooming/unzooming of the display object.
            * @return {Object} Returns jQuery object.
            */
            zoomStop : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.stopZooming();
                    }
                });
            },
            /*
            * Fits the display obejct's size to the viewport size and moves the object to the center of the viewport.
            * @return {Object} Returns jQuery object.
            */
            fitToViewport : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.setProperties(null, null, 0);
                    }
                });
            },
            /*
            * Sets the initial size of the display object and moves the object to the center of the viewport.
            * @return {Object} Returns jQuery object.
            */
            fullSize : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.setProperties(null, null, $t.data('lhpMIV').lc.sett.zoomLevel);
                    }
                });
            },
            /*
            * Control the correct position and size of the object displayed inside the viewport.
            * @return {Object} Returns jQuery object.
            */
            adaptsToContainer : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.adaptsToContainer();
                    }
                });
            },
            /*
            * ...
            * @return {Object} Returns object with control values. The object is identical as the object returned by the event 'mivChange'.
            */
            getCurrentState : function () {
                var $t = $(this), data = $t.data('lhpMIV'), res = {};
                if (data) {
                    res = $t.data('lhpMIV').lc.getCurrentState();
                }
                return res;
            },
            /*
            * Destructor. Removes the viewer from the page. Restores the original appearance and functionality of the outer <div> element. Allows to efficiently clean the memory.
            * @return {Object} Returns jQuery object.
            */
            destroy : function () {
                return this.each(function () {
                    var $t = $(this), data = $t.data('lhpMIV');
                    if (data) {
                        $t.data('lhpMIV').lc.destroy();
                        $t.prepend($t.data('lhpMIV').interImgsTmp);
                        $t.removeData('lhpMIV');
                    }
                });
            }
        };
        
        $.fn.lhpMegaImgViewer = function (method) {
            if (pubMet[method]) {
                return pubMet[method].apply(this, Array.prototype.slice.call(arguments, 1));
            } else if (typeof method === 'object' || !method) {
                return pubMet.init.apply(this, arguments);
            } else {
                $.error('Method ' +  method + ' does not exist on jQuery.lhpMegaImgViewer');
            }
        };
        
        /*location changer*/
        var LocationChanger = function (sett, $mainHolder, markersContainer) {
            this.isTouchDev = this.isTouchDevice();
            this.sett = sett;
            this.$mainHolder = $mainHolder;
            this.lastMousePageCoor = null;
            this.lastDrag = null;
            this.contentFullSize = {};
            this.$mivHol = null;
            this.$contentHol = null;
            this.$content = null;
            this.$preloadHol = null; 
            this.$blackScreen = null;
            this.$infoBox = null;
            this.$navHol = null;
            this.movingIntreval = null;
            this.movingDirectIntreval = null;
            this.navAutohideInterval = null;
            this.speedX = this.speedY = null;
            this.targetX = this.targetY = null;
            this.allow = {allowDown : false, allowUp : false, allowLeft : false, allowRight : false, allowZoom : false, allowUnzoom : false};
            this.isScaled = false;
            this.sett.zoomLevel = Math.abs(this.sett.zoomLevel);
            this.sett.zoomStep = Math.abs(this.sett.zoomStep);
            this.sm = new ScaleManager(this.sett.zoomLevel, this.sett.zoomStep);
            this.map = null;
            this.pinchData = {'dt':0, 'ds':0};
            
            /*markers*/
            this.markersContainer = markersContainer;
            this.markers = null;

            this.createHolders();
            
            /*load content*/
            this.contentLoader = new LoaderImgContent(this.sett.contentUrl, this.$contentHol, function(that) { 
                return function($content) {
                    that.imgContentStart($content);
                }
            }(this));
            this.contentLoader.loadStart();
            /**/
        };
        //initialization
        LocationChanger.prototype.isTouchDevice = function () {
            if (navigator.userAgent.toLowerCase().indexOf('chrome') > -1) {
                if(navigator.userAgent.match(/(iPad)|(iPhone)|(iPod)|(android)|(webOS)/i) == null) {
                    return false;
                }
            }
            return (('ontouchstart' in window) || window.DocumentTouch && document instanceof DocumentTouch);
        };
        LocationChanger.prototype.createHolders = function () {
            this.$mivHol = $('<div />')
            .addClass('lhp_miv_holder')
            .css({position : 'relative', overflow : 'hidden', width : this.sett.viewportWidth, height : this.sett.viewportHeight});
            
            this.$preloadHol = $('<div />')
            .addClass('lhp_miv_preload_holder');
            
            this.$contentHol = $('<div />')
            .addClass('lhp_miv_content_holder')
            .css({position : 'absolute'});
            
            this.$blackScreen = $('<div />')
            .addClass('lhp_miv_blackScreen')
            .css({position : 'absolute', 'z-index' : '9999', width : '100%', height : '100%'});

            this.$mivHol.append(this.$preloadHol);
            this.$mivHol.append(this.$blackScreen);
            this.$mivHol.append(this.$contentHol);
            this.$mainHolder.append(this.$mivHol);
            
            if(this.sett.testMode) {
                this.$infoBox = $('<div />').addClass('lhp_miv_infoBox_holder');
                this.$mivHol.append(this.$infoBox);
            }
        }
        LocationChanger.prototype.navBttCalcSize = function () {
            var width = 27, paddingHoriziontal = 0, paddingVertical = 4, ratio = this.sett.intNavBttSizeRation;
            
            if(ratio > 1) {
                paddingVertical = Math.ceil(paddingVertical * ratio);
                paddingHoriziontal = paddingVertical - 4;
                width += 2*paddingHoriziontal;
            }
            
            return {'width':width, 'paddingHoriziontal':paddingHoriziontal, 'paddingVertical':paddingVertical};
        }
        LocationChanger.prototype.iniNav = function () {
            var $ul = $('<ul />').addClass('ui-widget ui-helper-clearfix'),
            $mainHolder = this.$mainHolder,
            $navHol = this.$navHol,
            $li, $span,
            _this = this,
            navBttW = this.navBttCalcSize().width,
            paddingVertical = this.navBttCalcSize().paddingVertical,
            paddingHoriziontal = this.navBttCalcSize().paddingHoriziontal,
            navHolW = 0,
            btt = [['moveDown', 'moveStop', 'ui-icon-carat-1-n', 'intNavMoveDownBtt'], 
                ['moveUp', 'moveStop', 'ui-icon-carat-1-s', 'intNavMoveUpBtt'], 
                ['moveRight', 'moveStop', 'ui-icon-carat-1-w', 'intNavMoveRightBtt'], 
                ['moveLeft', 'moveStop', 'ui-icon-carat-1-e', 'intNavMoveLeftBtt'],
                ['zoom', 'zoomStop', 'ui-icon-zoomin', 'intNavZoomBtt'], 
                ['unzoom', 'zoomStop', 'ui-icon-zoomout', 'intNavUnzoomBtt'], 
                ['fitToViewport', null, 'ui-icon-stop', 'intNavFitToViewportBtt'], 
                ['fullSize', null, 'ui-icon-arrow-4-diag', 'intNavFullSizeBtt']];
                
            $.each(btt, function(i) {
                var mousedownFunc = btt[i][0],
                mouseupFunc = btt[i][1],
                settName = btt[i][3],
                $li, $span;
                
                if(_this.sett[settName]) {
                    navHolW += navBttW;

                    $li = $('<li />').addClass('ui-state-default ui-corner-all ' + mousedownFunc),
                    $span = $('<span />').addClass('ui-icon ' + btt[i][2])
                    $li.append($span);
                    $ul.append($li);
                    
                    $li.css('padding', paddingVertical + 'px ' + paddingHoriziontal + 'px');

                    $li.bind('mouseenter.lhpMIV touchstart.lhpMIV', function() { 
                        if(!$(this).hasClass('lhp_miv_nav_btt_disab')) {
                            $(this).addClass('ui-state-hover');
                        }
                    });

                    $li.bind('mouseleave.lhpMIV touchend.lhpMIV', function() { 
                        $(this).removeClass('ui-state-hover');
                    });
                    
                    $li.bind( ((_this.isTouchDev) ? 'touchstart.lhpMIV' : 'mousedown.lhpMIV'), function(func) { 
                        return function(e) { 
                            if(!$(this).hasClass('lhp_miv_nav_btt_disab')) {
                                $mainHolder.lhpMegaImgViewer(func);
                            }
                            e.preventDefault();
                        } 
                    }(mousedownFunc));

                    if(mouseupFunc) {
                        $li.bind( ((_this.isTouchDev) ? 'touchend.lhpMIV' : 'mouseup.lhpMIV'), function(func) { 
                            return function(e) { 
                                if(!$(this).hasClass('lhp_miv_nav_btt_disab')) {
                                    $mainHolder.lhpMegaImgViewer(func);
                                }
                                e.preventDefault();
                            } 
                        }(mouseupFunc));
                    }
                }
                
            });
            
            /*position*/
            if(this.$navHol.hasClass('lhp_miv_nav_pos_L') || this.$navHol.hasClass('lhp_miv_nav_pos_R')) {
                this.$navHol.css('width', navBttW);
                this.$navHol.css('margin-top', -navHolW/2); 
            }
            if(this.$navHol.hasClass('lhp_miv_nav_pos_T') || this.$navHol.hasClass('lhp_miv_nav_pos_B')) {
                this.$navHol.css('margin-left', -navHolW/2); 
            }

            $mainHolder.bind('mivChange.lhpMIV', function(e) {
                
                var c1 = 'lhp_miv_nav_btt_disab', c2 = 'ui-state-hover';

                if(e.allowDown) {
                    $navHol.find('.moveDown').removeClass(c1);
                } else {
                    $navHol.find('.moveDown').removeClass(c2).addClass(c1);
                }
                
                if(e.allowUp) {
                    $navHol.find('.moveUp').removeClass(c1);
                } else {
                    $navHol.find('.moveUp').removeClass(c2).addClass(c1);
                }
                
                if(e.allowLeft) {
                    $navHol.find('.moveLeft').removeClass(c1);
                } else {
                    $navHol.find('.moveLeft').removeClass(c2).addClass(c1);
                }
                
                if(e.allowRight) {
                    $navHol.find('.moveRight').removeClass(c1);
                } else {
                    $navHol.find('.moveRight').removeClass(c2).addClass(c1);
                }
                
                if(e.allowZoom) {
                    $navHol.find('.zoom').removeClass(c1);
                    $navHol.find('.fullSize').removeClass(c1);
                } else {
                    $navHol.find('.zoom').removeClass(c2).addClass(c1);
                    $navHol.find('.fullSize').removeClass(c2).addClass(c1);
                }
                
                if(e.allowUnzoom) {
                    $navHol.find('.unzoom').removeClass(c1);
                    $navHol.find('.fitToViewport').removeClass(c1);
                } else {
                    $navHol.find('.unzoom').removeClass(c2).addClass(c1);
                    $navHol.find('.fitToViewport').removeClass(c2).addClass(c1);
                }

            });
            
            if(this.sett.intNavAutoHide) {
                $navHol.css('display', 'none');
                $mainHolder.bind('mouseenter.lhpMIV touchstart.lhpMIV', function() { 
                    clearInterval(_this.navAutohideInterval);
                    $navHol.fadeIn('fast'); 
                });
                $mainHolder.bind('mouseleave.lhpMIV touchend.lhpMIV', function() { 
                    clearInterval(_this.navAutohideInterval);
                    _this.navAutohideInterval = setInterval(function($navHol){
                        return function () {
                            $navHol.stop().clearQueue().fadeOut('fast');
                        };
                    }($navHol), 1000);
                });
            }
            
            $navHol.append($ul);
        }
        LocationChanger.prototype.imgContentStart = function ($content) {
            this.$content = $content;
            $content.addClass('lhp_miv_content').css({'float' : 'left'});
            
            this.contentFullSize = {'w' : $content.width(), 'h' : $content.height()};
            this.sett.mainImgWidth = this.contentFullSize.w;
            this.sett.mainImgHeight = this.contentFullSize.h;
            
            this.start();
            this.$preloadHol.remove();
            this.$blackScreen.animate({ opacity : 0 }, { duration : 500, complete : function(){ $(this).remove(); }});
            this.dispatchEventReady();
        }
        LocationChanger.prototype.start = function () {
            
            if(this.sett.mapEnable && this.sett.mapThumb) {
                this.map = new Map(this.sett, this.$mainHolder, this.$content, this.isTouchDev);
                this.map.ini(this.$mivHol);
            }
            
            if(this.sett.intNavEnable) {
                this.$navHol = $('<div class="lhp_miv_nav"/>').addClass('lhp_miv_nav_pos_' + this.sett.intNavPos);
                this.iniNav();
                this.$mivHol.prepend(this.$navHol);
            }
            
            this.markers = new Markers(this.$mainHolder, this.$contentHol, this.markersContainer, this.isTouchDev, this.sett.popupShowAction, this.sett.startScale);
            this.markers.ini();
            
            if(this.isTouchDev) {
                this.$contentHol.hammer({'preventDefault':true});
                this.$contentHol.off("touch", this.mousedownHandler).on("touch", {'_this' : this}, this.mousedownHandler);
                this.$contentHol.on("pinch", {'_this' : this}, this.pinchHandler);
                
            } else {
                this.$contentHol.bind('mouseenter.lhpMIV', {'_this' : this}, this.mouseenterHandler);
                this.$contentHol.bind('mousedown.lhpMIV', {'_this' : this}, this.mousedownHandler);
                this.$contentHol.bind('mouseup.lhpMIV', {'_this' : this}, this.mouseupHandler);
                this.$contentHol.bind('mouseleave.lhpMIV', {'_this' : this}, this.mouseupHandler);
                this.$contentHol.bind('mousewheel.lhpMIV', {'_this' : this}, this.mousewheelHandler);
            
                if(this.sett.testMode) {
                    this.$contentHol.bind('mousemove.lhpMIV', {'_this' : this}, this.showCurrentCoor);
                }
            }
            
            this.setProperties(this.sett.startX, this.sett.startY, this.sett.startScale, true);
        }   
        LocationChanger.prototype.destroy = function () {
            /*clear content*/
            this.contentLoader.dispose();
            this.contentLoader = null;
            
            /*clear callback*/
            this.animStop();
            this.stopMoving();
            this.stopDirectMoving();
            
            /*destroy markers*/
            if(this.markers) {
                this.markers.destroy();
            }
            
            /*clear nav handler*/
            if(this.$navHol) {
                this.$navHol.find('li').each(function(i) {
                    $(this).unbind();
                });
            }
            
            /*destroy map*/
            if(this.map) {
                this.map.destroy();
            }

            /*clear handler*/
            this.$mainHolder.unbind('.lhpMIV');
            this.$contentHol.unbind();
            
            /*clear holders*/
            this.$mivHol.remove();

            /*clear properties*/
            $.each(this, function(k, v) {
                if(!$.isFunction(v)) {
                    k = null;
                }
            });
        }
        //mouse handlers
        LocationChanger.prototype.mouseenterHandler = function (e) {
            if(!e.data._this.sett.testMode) e.data._this.$contentHol.removeClass('lhp_cursor_drag').addClass('lhp_cursor_hand');
        }
        LocationChanger.prototype.mousedownHandler = function (e) {

    /*
            if($(e.target).hasClass('eb-link')) {
                $(e.target).click();
            }
    */

            if($(e.target).hasClass('lhp_miv_content')) {
                var _this = e.data._this,
                    contactPoints = contactPointsList(e);
                
                _this.animStop(true);
                _this.stopMoving();
                _this.stopDirectMoving();
                
                _this.lastMousePageCoor = contactPoints[0];
                
                if(_this.isTouchDev) {
                    _this.pinchData.dt = 0;
                    _this.pinchData.ds = null;
                    _this.$contentHol.off("drag", _this.mousemoveHandler);
                    _this.$contentHol.off("release", _this.positioning);
                    if(contactPoints.length < 2) {
                        _this.$contentHol.on("drag", {'_this' : _this}, _this.mousemoveHandler);
                        _this.$contentHol.on("release", {'_this' : _this}, _this.positioning);
                    }
                } else {
                    _this.$contentHol.removeClass('lhp_cursor_hand').addClass('lhp_cursor_drag');
                    _this.$contentHol.unbind('mousemove.lhpMIV', _this.mousemoveHandler).bind('mousemove.lhpMIV', {'_this' : _this}, _this.mousemoveHandler);
                    _this.$contentHol.unbind({'mouseup.lhpMIV' : _this.positioning}).bind('mouseup.lhpMIV' , {'_this' : _this}, _this.positioning);
                }
                
                e.preventDefault();
            }

        }
        LocationChanger.prototype.pinchHandler = function (e) {
            if($(e.target).hasClass('lhp_miv_content')) {
                var _this = e.data._this,
                    dt = e.gesture.timeStamp - _this.pinchData.dt,
                    ds = e.gesture.scale - _this.pinchData.ds,
                    dsIsNull = _this.pinchData.ds === null;
                    
                if(dt > 100 && Math.abs(ds) > 0.1) {
                        
                    _this.animStop();
                    _this.stopMoving();
                    _this.stopDirectMoving();
                    
                    _this.pinchData.dt = e.gesture.timeStamp;   
                    _this.pinchData.ds = e.gesture.scale;
                    
                    if(!dsIsNull) {
                        var scale = _this.getCurrentState().scale,
                            newScale = (ds > 0) ? _this.sm.nextScale() : _this.sm.prevScale(),
                            newProp = _this.calculateScale(e, newScale);
                    
                        _this.animSizeAndPos(newProp.x, newProp.y, newProp.w, newProp.h, false);
                    }
                }
            }
        }
        LocationChanger.prototype.mousemoveHandler = function (e) {
            if($(e.target).hasClass('lhp_miv_content')) {
                var _this = e.data._this;

                if(_this.isTouchDev) {
                    _this.$contentHol.off("release", _this.positioning);
                    _this.$contentHol.off("release", _this.stopDraggingHandler).on("release", {'_this' : _this}, _this.stopDraggingHandler);
                } else {
                    _this.$contentHol.unbind('mouseup.lhpMIV', _this.positioning);
                    _this.$contentHol.unbind({'mouseup.lhpMIV' : _this.stopDraggingHandler}).bind('mouseup.lhpMIV' , {'_this' : _this}, _this.stopDraggingHandler);
                    _this.$contentHol.unbind({'mouseleave.lhpMIV' : _this.stopDraggingHandler}).bind('mouseleave.lhpMIV' , {'_this' : _this}, _this.stopDraggingHandler);
                }

                _this.dragging(e, 'hard');
                e.preventDefault();
            }
        }
        LocationChanger.prototype.mouseupHandler = function (e) {
            var _this = e.data._this;
            _this.$contentHol.unbind('mousemove.lhpMIV', _this.mousemoveHandler);
            _this.$contentHol.unbind('mouseup.lhpMIV', _this.positioning);
            
            if(!_this.sett.testMode) {
                _this.$contentHol.removeClass('lhp_cursor_drag').addClass('lhp_cursor_hand');
            } else {
                _this.$contentHol.css('cursor', 'default');
            }
        }
        LocationChanger.prototype.stopDraggingHandler = function (e) {
            var _this = e.data._this;
            if(_this.isTouchDev) {
                _this.$contentHol.off("release", _this.stopDraggingHandler);
            } else {
                _this.$contentHol.unbind({'mouseup.lhpMIV' : _this.stopDraggingHandler});
                _this.$contentHol.unbind({'mouseleave.lhpMIV' : _this.stopDraggingHandler});
            }
            
            _this.dragging(e, 'inertia');
        }
        LocationChanger.prototype.mousewheelHandler = function (e, delta) {
            var _this = e.data._this,
            newScale = (delta > 0) ? _this.sm.nextScale() : _this.sm.prevScale(),
            newProp = _this.calculateScale(e, newScale);
            
            _this.animStop();
            _this.stopMoving();
            _this.stopDirectMoving();
            _this.animSizeAndPos(newProp.x, newProp.y, newProp.w, newProp.h);
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
        LocationChanger.prototype.showCurrentCoor = function (e) {
            var _this = e.data._this,
            mousePageCoor = contactPointsList(e)[0],
            contentHolPos = _this.$contentHol.position(),
            mivHolOff = _this.$mivHol.offset(),
            iterimScale =  _this.$content.width() / _this.contentFullSize.w;

            mousePageCoor.x = Math.round((mousePageCoor.x - contentHolPos.left - mivHolOff.left) / iterimScale);
            mousePageCoor.y = Math.round((mousePageCoor.y - contentHolPos.top - mivHolOff.top) / iterimScale);

            _this.$infoBox.css('display', 'block');
            _this.$infoBox.html('x:' + mousePageCoor.x + ' y:' + mousePageCoor.y);
        }
        //changers
        LocationChanger.prototype.adaptsToContainer = function () {
            if(this.$content) {
                var iterimScale =  this.$content.width() / this.contentFullSize.w;
                iterimScale = (iterimScale > this.sett.zoomLevel) ? this.sett.zoomLevel : iterimScale;
                
                this.animStop();
                this.stopMoving();
                this.stopDirectMoving();
                this.setProperties(null, null, iterimScale, true);
            }
        }
        LocationChanger.prototype.beginZooming = function (t) {
            
            if(this.$content) {
            
                var delta = (t == 'Z') ? 1 : -1,
                data = {_this : this},
                mivCenter = {'x' : (this.$mivHol.width() / 2), 'y' : (this.$mivHol.height() / 2)},
                mivHolOff = this.$mivHol.offset(),
                mouseMivCenter = {'x' : (mivCenter.x + mivHolOff.left), 'y' : (mivCenter.y + mivHolOff.top)},
                e = {data : data, pageX : mouseMivCenter.x, pageY : mouseMivCenter.y }; //pseudo event object

                this.animStop(true);
                this.stopMoving();
                this.stopDirectMoving();

                if(!this.movingIntreval) {
                    this.movingIntreval = setInterval(function(_this, e, delta){
                            return function () {
                                _this.zooming(e, delta);
                            };
                    }(this, e, delta), this.sett.animTime / 5);
                }

                this.zooming(e, delta);
            } 
        }
        LocationChanger.prototype.zooming = function (e, delta) {
            var newScale = (delta > 0) ? this.sm.nextScale() : this.sm.prevScale(),
            newProp = this.calculateScale(e, newScale);
            
            this.animStop();
            this.animSizeAndPos(newProp.x, newProp.y, newProp.w, newProp.h);
            
            if(this.sett.fitToViewportShortSide) {
                if(newScale >= this.sett.zoomLevel || newProp.w <= this.$mivHol.width() || newProp.h <= this.$mivHol.height()) {
                    this.stopZooming();
                }
            } else {
                if(newScale >= this.sett.zoomLevel || (newProp.w <= this.$mivHol.width() && newProp.h <= this.$mivHol.height())) {
                    this.stopZooming();
                }
            }
        }
        LocationChanger.prototype.stopZooming = function () {
            this.stopMoving();
        }
        LocationChanger.prototype.beginDirectMove = function (direct) {
            
            if(this.$content) {
                
                this.animStop(true);
                this.stopMoving();
                this.sm.setScale(this.$content.width() / this.contentFullSize.w);
                this.speedX = this.speedY = 0;

                switch(direct) {
                    case 'U':
                        this.speedY = -50000 / this.sett.animTime;
                        break;
                    case 'D':
                        this.speedY = 50000 / this.sett.animTime;
                        break;
                    case 'L':
                        this.speedX = -50000 / this.sett.animTime;
                        break;
                    case 'R':
                        this.speedX = 50000 / this.sett.animTime;
                        break;
                }

                if(!this.movingDirectIntreval && (this.speedX || this.speedY)) {
                    this.movingDirectIntreval = setInterval(function(_this){
                            return function () {
                                _this.directMoveWithInertia();
                            };
                    }(this), 10);
                }
            } 
        }
        LocationChanger.prototype.directMoveWithInertia = function () {
            var holLeft = this.$contentHol.position().left,
            holTop = this.$contentHol.position().top,
            targetX = Math.ceil(holLeft + this.speedX),
            targetY = Math.ceil(holTop + this.speedY),
                    safeTarget;
            
            if(!this.movingIntreval) {
                this.movingIntreval = setInterval(function(_this){
                        return function () {
                            _this.moveWithInertia();
                        };
                }(this), 10);
            }
            
            safeTarget = this.getSafeTarget(targetX, targetY, this.speedX, this.speedY);
            
            this.targetX = Math.round(safeTarget.x); 
            this.targetY = Math.round(safeTarget.y);
        }
        LocationChanger.prototype.stopDirectMoving = function () {
            clearInterval(this.movingDirectIntreval);
            this.movingDirectIntreval = null;
        }
        LocationChanger.prototype.dragging = function (e, type) {
            var draggIner = this.sett.draggInertia,
            mousePageCoor = contactPointsList(e)[0],
            draggShftX = mousePageCoor.x - this.lastMousePageCoor.x,
            draggShftY = mousePageCoor.y - this.lastMousePageCoor.y;
            
            if(type == 'inertia' && this.lastDragg) {
                this.draggingWithInertia(this.lastDragg.x * draggIner, this.lastDragg.y * draggIner);
            } else {
                this.draggingHard(draggShftX, draggShftY);
            }
            
            this.lastDragg = {x : (Math.abs(draggShftX) < 5) ? 0 : draggShftX, 
                               y : (Math.abs(draggShftY) < 5) ? 0 : draggShftY};
            
            this.lastMousePageCoor = mousePageCoor;
        }
        LocationChanger.prototype.draggingHard = function (draggShftX, draggShftY) {
            var contentHolPos = this.$contentHol.position(),
            targetX = contentHolPos.left + draggShftX,
            targetY = contentHolPos.top + draggShftY,
            safeTarget = this.getSafeTarget(targetX, targetY, draggShftX, draggShftY);
            
            this.animStop();
            this.$contentHol.css({'left' : safeTarget.x, 'top' : safeTarget.y});
        }
        LocationChanger.prototype.draggingWithInertia = function (draggShftX, draggShftY) {
            var targetX = this.targetX + draggShftX,
            targetY = this.targetY + draggShftY,
            safeTarget;
            
            if(!this.movingIntreval) {
                this.movingIntreval = setInterval(function(_this){
                        return function () {
                            _this.moveWithInertia();
                        };
                }(this), 10);
                targetX = this.$contentHol.position().left + draggShftX;
                targetY = this.$contentHol.position().top + draggShftY;
            }
            
            safeTarget = this.getSafeTarget(targetX, targetY, draggShftX, draggShftY);
            
            this.targetX = Math.round(safeTarget.x); 
            this.targetY = Math.round(safeTarget.y);
        }
        LocationChanger.prototype.getSafeTarget = function (targetX, targetY, moveDirectX, moveDirectY) {
            var limits = this.getLimit(this.sm.getScale()),
            xMin = limits.xMin,
            xMax = limits.xMax,
            yMin = limits.yMin,
            yMax = limits.yMax,
            mivHolW = this.$mivHol.width(),
            mivHolH = this.$mivHol.height(),
            mivHolCentX = mivHolW/2,
            mivHolCentY = mivHolH/2,
            newContentW = this.contentFullSize.w * this.sm.getScale(),
            newContentH = this.contentFullSize.h * this.sm.getScale();
            
            /*Y*/
            if((moveDirectY < 0) && (targetY < yMin)) { //move up limit
                targetY = yMin;
            } else if((moveDirectY > 0) && (targetY > yMax)) { // move down limit
                targetY = yMax;
            }
            
            if (newContentH < mivHolH)
            {
                targetY = mivHolCentY - newContentH / 2;
            }
            
            /*X*/
            if((moveDirectX < 0) && (targetX < xMin)) { //move left limit
                targetX = xMin;
            } else if((moveDirectX > 0) && (targetX > xMax)) { //move right limit 
                targetX = xMax;
            }
            
            if (newContentW < mivHolW)
            {
                targetX = mivHolCentX - newContentW / 2;
            }
            
            return {x : targetX, y : targetY};
        }
        LocationChanger.prototype.moveWithInertia = function () {
            var contentHolPos = this.$contentHol.position(),
            damping = this.sett.dragSmooth,
            distX, distY;
            
            contentHolPos.left = Math.ceil(contentHolPos.left);
            contentHolPos.top = Math.ceil(contentHolPos.top);
            distX = (this.targetX - contentHolPos.left)/damping;
            distY = (this.targetY - contentHolPos.top)/damping;
            
            if(Math.abs(distX) < 1) {
                distX = (distX > 0) ? 1 : -1
            }
            
            if(Math.abs(distY) < 1) {
                distY = (distY > 0) ? 1 : -1
            }
            
            if(contentHolPos.left == this.targetX) {
                distX = 0;
            }
            
            if(contentHolPos.top == this.targetY) {
                distY = 0;
            }
            
            this.$contentHol.css({'left' : contentHolPos.left + distX, 'top' : contentHolPos.top + distY});
            this.dispatchEventChange();
            
            if(contentHolPos.left == this.targetX && contentHolPos.top == this.targetY) {
                this.stopDirectMoving();
                this.stopMoving();
            }
        }
        LocationChanger.prototype.stopMoving = function () {
            clearInterval(this.movingIntreval);
            this.movingIntreval = null;
        }
        LocationChanger.prototype.positioning = function (e) {
            if($(e.target).hasClass('lhp_miv_content')) {
                var _this = e.data._this, 
                newProp = _this.calculatePosInCenter(e);
                
                _this.animStop();
                _this.stopMoving();
                _this.stopDirectMoving();
                _this.animSizeAndPos(newProp.x, newProp.y);
            }
        }
        LocationChanger.prototype.setProperties = function (x, y, scale, noAnim) {
            if(this.$content) {
                var data = {_this : this},
                mivCenter = {'x' : (this.$mivHol.width() / 2), 'y' : (this.$mivHol.height() / 2)},
                mivHolOff = this.$mivHol.offset(),
                mouseMivCenter = {'x' : (mivCenter.x + mivHolOff.left), 'y' : (mivCenter.y + mivHolOff.top)},
                e = {data : data, pageX : mouseMivCenter.x, pageY : mouseMivCenter.y }, //pseudo event object
                contentHolPos = this.$contentHol.position(),
                newProp, iterimScale,
                newX = contentHolPos.left, newY = contentHolPos.top, newW = this.$content.width(), newH = this.$content.height();
                
                x = parseFloat(x); 
                y = parseFloat(y); 
                scale = parseFloat(scale);
                
                if(!isNaN(scale)) {
                    if(scale > this.sett.zoomLevel) {
                        scale = this.sett.zoomLevel;
                    }
                    newProp = this.calculateScale(e, scale);
                    newX = newProp.x;
                    newY = newProp.y;
                    newW = newProp.w;
                    newH = newProp.h;
                }
                
                iterimScale =  newW / this.contentFullSize.w;
                
                if(!isNaN(x)) {
                    newX = -(x * iterimScale) + mivCenter.x;
                }
                
                if(!isNaN(y)) {
                    newY = -(y * iterimScale) + mivCenter.y;
                }
                
                this.animStop();
                this.stopMoving();
                this.stopDirectMoving();
                this.animSizeAndPos(newX, newY, newW, newH, noAnim);
            }
        }
        LocationChanger.prototype.calculatePosInCenter = function (e) {
            var contentHolPos = this.$contentHol.position(),
            mivHolOff = this.$mivHol.offset(),
            mivCenter = {'x' : (this.$mivHol.width() / 2), 'y' : (this.$mivHol.height() / 2)},
            mousePageCoor = contactPointsList(e)[0],
            mouseHolCoor = {'x' : (mousePageCoor.x - mivHolOff.left), 'y' : (mousePageCoor.y - mivHolOff.top)},
            shftX, shftY,
            newX, newY;
            
            shftX = mivCenter.x - mouseHolCoor.x;
            shftY = mivCenter.y - mouseHolCoor.y;
            newX = contentHolPos.left + shftX;
            newY = contentHolPos.top + shftY;
            
            return {x : newX, y : newY, 'shftX' : shftX, 'shftY' : shftY};
        }
        LocationChanger.prototype.calculateScale = function (e, newScale) {
            var mivHolOff = this.$mivHol.offset(),
            contentOff = this.$content.offset(),
            mousePageCoor = contactPointsList(e)[0], 
            iterimScale,
            mouseContentCoor,
            newX, newY, newW, newH;
            
            newScale = this.getSafeScale(newScale);
            this.sm.setScale(newScale);
            iterimScale =  this.$content.width() / this.contentFullSize.w;
            
            mouseContentCoor = {'x' : (mousePageCoor.x - contentOff.left) / iterimScale,
                                'y' : (mousePageCoor.y - contentOff.top) / iterimScale};
                                
            newW = Math.round(this.contentFullSize.w * newScale);
            newH = Math.round(this.contentFullSize.h * newScale);
            newX = Math.round(contentOff.left - mivHolOff.left + mouseContentCoor.x * (iterimScale - newScale));
            newY = Math.round(contentOff.top - mivHolOff.top + mouseContentCoor.y * (iterimScale - newScale));
            
            return {x : newX, y : newY, w : newW, h : newH};
        }
        LocationChanger.prototype.getSafeScale = function (newScale) {
            var safeScale = (newScale <= 0) ? 0.00001 : newScale, 
            mivHolW = this.$mivHol.width(),
            mivHolH = this.$mivHol.height(),
            defContentW = this.contentFullSize.w,
            defContentH = this.contentFullSize.h,
            newContentW = defContentW * safeScale,
            newContentH = defContentH * safeScale,
            horScale = mivHolW/defContentW, 
            verScale = mivHolH/defContentH,
            mivHolProp = mivHolW/mivHolH, //viewport proportion; p < 1 -  vertical; p > 1 - horizontal
            contentProp = newContentW/newContentH; //content proportion
                

            if(this.sett.fitToViewportShortSide) {
                if(newContentW < mivHolW || newContentH < mivHolH) {
                    horScale = mivHolW / this.contentFullSize.w; 
                    verScale = mivHolH / this.contentFullSize.h; 
                    safeScale = Math.max(horScale, verScale);
                    
                    if (!this.sett.contentSizeOver100 && (defContentW <= mivHolW || defContentH <= mivHolH))
                    {
                        safeScale = 1;
                    }
                }
            } else {
                if (newContentW < mivHolW && newContentH < mivHolH) {
                    if (contentProp <= mivHolProp)
                        safeScale = verScale;
                    else
                        safeScale = horScale;
                }
                
                if (!this.sett.contentSizeOver100 && defContentW <= mivHolW && defContentH <= mivHolH)
                {
                    safeScale = 1;
                }
            }

            return safeScale;   
        }
        LocationChanger.prototype.getLimit = function (inScale) {
            var xMin = -(Math.round(this.contentFullSize.w * inScale) - this.$mivHol.width()),
            yMin = -(Math.round(this.contentFullSize.h * inScale) - this.$mivHol.height());
            return {'xMin' : xMin, 'xMax' : 0, 'yMin' : yMin, 'yMax' : 0};
        }
        LocationChanger.prototype.getSafeXY = function (x, y, inScale) {
            var limits = this.getLimit(inScale),
            mivHolW = this.$mivHol.width(),
            mivHolH = this.$mivHol.height(),
            mivHolCentX = mivHolW/2,
            mivHolCentY = mivHolH/2,
            defContentW = this.contentFullSize.w,
            defContentH = this.contentFullSize.h,
            newContentW = defContentW * inScale,
            newContentH = defContentH * inScale,
            safeX = x, safeY = y;
            
            
            /*X*/
            if (newContentW < mivHolW)
            {
                if (x < limits.xMin || x > limits.xMax)
                    safeX = mivHolCentX - newContentW / 2;
            }
            else
            {
                if(x < limits.xMin) {
                    safeX = limits.xMin;
                } else if(x > limits.xMax) {
                    safeX = limits.xMax;
                }
            }
            
            /*Y*/
            if (newContentH < mivHolH)
            {
                if (y < limits.yMin || y > limits.yMax)
                    safeY = mivHolCentY - newContentH / 2;
            }
            else
            {
                if(y < limits.yMin) {
                    safeY = limits.yMin;
                } else if(y > limits.yMax) {
                    safeY = limits.yMax;
                }
            }
            
            return {'x' : safeX, 'y' : safeY};
        }
        LocationChanger.prototype.animSizeAndPos = function (x, y, w, h, noAnim) {
            var safeXY, iterimScale,
            stepHandlerAnimPos =  function(_this) { 
                return function() { 
                    _this.dispatchEventChange();
                } 
            }(this),
            completeHandlerAnimPos =  function(_this) { 
                return function() { 
                    _this.dispatchEventChange();
                } 
            }(this),
            stepHandlerAnimSize =  function(_this) { 
                return function() {
                    _this.dispatchEventChange();
                } 
            }(this),
            completeHandlerAnimSize =  function(_this) { 
                return function() {
                    _this.isScaled = false;
                    _this.dispatchEventChange();
                } 
            }(this);
            

            if(w != undefined) {
                iterimScale =  w / this.contentFullSize.w;
            } else {
                iterimScale =  this.$content.width() / this.contentFullSize.w;
            }
            
            if(x != undefined && y != undefined) {
                safeXY = this.getSafeXY(x, y, iterimScale);
                if(noAnim) {
                    this.$contentHol.css({ left : safeXY.x, top : safeXY.y });
                    completeHandlerAnimPos();
                } else {
                    this.$contentHol.animate({ left : safeXY.x, top : safeXY.y }, 
                                             { duration : this.sett.animTime, easing : 'easeOutCubic', 
                                               step : stepHandlerAnimPos,
                                               complete : completeHandlerAnimPos });
                }
            }
            if(w != undefined && h != undefined && (w != this.$content.width() || h != this.$content.height())) {
                this.isScaled = true;
                if(noAnim) {
                    this.$content.css({ width : w, height : h });
                    stepHandlerAnimSize();
                    completeHandlerAnimSize();
                } else {
                    this.$content.animate({ width : w, height : h }, 
                                          { duration : this.sett.animTime, easing : 'easeOutCubic',
                                            step : stepHandlerAnimSize,
                                            complete : completeHandlerAnimSize }); 
                }
            }
        }
        LocationChanger.prototype.animStop = function (saveScale) {
            if(this.$contentHol && this.$content) {
                this.$contentHol.stop().clearQueue();
                this.$content.stop().clearQueue();
                
                if(saveScale) {
                    this.sm.setScale(this.$content.width() / this.contentFullSize.w);
                }
                
                this.dispatchEventChange();
            }
        }
        LocationChanger.prototype.dispatchEventChange = function () {
            var a = this.getCurrentState(),
            e = $.Event("mivChange", a);

            this.allow = a;
            this.$mainHolder.trigger(e);
        }
        LocationChanger.prototype.dispatchEventReady = function () {
            this.$mainHolder.trigger(
                $.Event("mivReady")
            );
        }
        LocationChanger.prototype.getCurrentState = function () {
            var a = {};
            
            if(this.$content) {
            
                var contentHolPos = this.$contentHol.position(),
                limits = this.getLimit(this.sm.getScale()),
                contentW = this.$content.width(),
                contentH = this.$content.height(),
                mivCenter = {'x' : (this.$mivHol.width() / 2), 'y' : (this.$mivHol.height() / 2)},
                iterimScale =  contentW / this.contentFullSize.w;

                /*position*/
                a.allowDown = (Math.ceil(contentHolPos.top) < Math.ceil(limits.yMax));
                a.allowUp = (Math.ceil(contentHolPos.top) > Math.ceil(limits.yMin));
                a.allowRight = (Math.ceil(contentHolPos.left) < Math.ceil(limits.xMax));
                a.allowLeft = (Math.ceil(contentHolPos.left) > Math.ceil(limits.xMin));

                /*scale*/
                a.allowZoom = (contentW / this.contentFullSize.w < this.sett.zoomLevel);
                if(this.sett.fitToViewportShortSide) {
                    a.allowUnzoom = (contentW > this.$mivHol.width() && contentH > this.$mivHol.height());
                } else {
                    a.allowUnzoom = (contentW > this.$mivHol.width() || contentH > this.$mivHol.height());
                } 

                /*prop width, height viewport-content*/
                a.wPropViewpContent = this.$mivHol.width() / contentW;
                a.hPropViewpContent = this.$mivHol.height() / contentH;

                /*content position in viewport center*/
                a.xPosInCenter = Math.round((-contentHolPos.left + mivCenter.x) / iterimScale);
                a.yPosInCenter = Math.round((-contentHolPos.top + mivCenter.y) / iterimScale);

                /*scale*/
                a.scale = iterimScale;

                /*is scaled*/
                a.isScaled = this.isScaled;
            
            }
            
            return a;
        }
        LocationChanger.prototype.allowCompare = function (_new, _old) {
            var res = true;
            
            $.each(_new, function(k){
                if(_new[k] != _old[k]) {
                    res = false;
                    return;
                }
            });
            
            return res;
        }
        
        /*scale manager*/
        var ScaleManager = function(zoomLevel, zoomStep) {
            this.step = zoomStep;
            this.curr = 1;
            this.zoomLevel = zoomLevel;
        };
        ScaleManager.prototype.getScale = function() {
            return this.curr;
        }
        ScaleManager.prototype.setScale = function(v) {
            this.curr = v;
        }
        ScaleManager.prototype.nextScale = function() {
            var scale = this.curr + this.step;
            if(scale > this.zoomLevel) {
                this.curr = this.zoomLevel;
            } else {
                this.curr = scale;
            }
            return this.getScale();
        }
        ScaleManager.prototype.prevScale = function() {
            var scale = this.curr - this.step;
            if(scale < this.step) {
                this.curr = 0;
            } else {
                this.curr = scale;
            }
            return this.getScale();
        }
        /**/
        
        /*content loaders*/
        var LoaderImgContent = function (url, $imgHolder, callback) {
            this.url = url;
            this.$imgHolder = $imgHolder;
            this.callback = callback;
        }
        LoaderImgContent.prototype.loadStart = function() {
            var $img = $('<img/>');

            $img.one('load', function (that){ 
                return function (e) {
                    that.loadComplete(e);
                }
            }(this));

            this.$imgHolder.prepend($img);
            $img.attr('src', this.url); //load
        }
        LoaderImgContent.prototype.loadComplete = function(e) {
            if(this.callback) {
                this.callback($(e.currentTarget));
            }
        }
        LoaderImgContent.prototype.dispose = function() {
            this.callback = null;
        }
        /**/
        
        /*map*/
        var Map = function (sett, $mainHolder, $previewImg, isTouchDev) {
            this.contentLoader = null;
            this.isTouchDev = isTouchDev;
            this.sett = sett;
            this.$mainHolder = $mainHolder;
            this.$previewImg = $previewImg;
            this.$img = null;
            this.$mapHol = null;
            this.$mapWrappHol = null;
            this.$vr = null;
            this.lastMousePageCoor = {};
            this.contentLoadStartTimeout = null;
        }
        Map.prototype.ini = function ($mivHol) {
            this.$mapHol =  $('<div class="lhp_miv_map"/>');
            this.$mapWrappHol = $('<div class="lhp_miv_map_wrapp_hol"/>');
            this.$mapHol.append(this.$mapWrappHol);
            
            $mivHol.prepend(this.$mapHol);
            
            /*load content*/
            this.contentLoader = new LoaderImgContent(this.sett.mapThumb, this.$mapWrappHol, function(that) { 
                return function($content) {
                    that.start($content);
                }
            }(this));
            
            var _this = this;
            this.contentLoadStartTimeout = setTimeout(function() {
                return function() {_this.contentLoader.loadStart();}
            }(), 10);
        }
        Map.prototype.start = function ($content) {
            var w = $content.width(),
            h = $content.height(),
            e;
            
            this.$img = $content;
            this.$img.css({'cursor' : 'pointer'});
            
            this.$mapHol.addClass('lhp_miv_map_pos_' + this.sett.mapPos)
            .css({'width' : w, 'height' : h});

            this.$mapWrappHol.addClass('lhp_miv_map_wrapp_hol_' + this.sett.mapPos)
            .css({'width' : w, 'height' : h});

            switch(this.sett.mapPos) {
                case 'T':
                case 'B':
                    this.$mapHol.css('margin-left', -w/2)
                    break;
                case 'L':
                case 'R':
                    this.$mapHol.css('margin-top', -h/2)
                    break;
            }

            this.$mapWrappHol.append(this.$img);

            this.$vr  =  $('<div class="lhp_miv_map_vr"/>')
            .css({'position' : 'absolute', 'z-index' : 2})
            .appendTo(this.$mapWrappHol);

            this.vrAddInteractions();
            this.$mainHolder.bind('mivChange.lhpMIV', {'_this' : this}, this.mivChangeHandler);
            
            e = this.$mainHolder.lhpMegaImgViewer('getCurrentState');
            e.data = {};
            e.data._this = this;
            this.mivChangeHandler(e);
        }
        Map.prototype.destroy = function () {
            clearTimeout(this.contentLoadStartTimeout);
            
            /*clear handler*/
            this.$vr.unbind('.lhpMIV');
            this.$mapHol.unbind('.lhpMIV');
            this.$img.unbind('.lhpMIV');
            
            this.contentLoader.dispose();
            this.contentLoader = null;

        }
        Map.prototype.vrAddInteractions = function () {
            if(this.isTouchDev) {
                this.$vr.bind('touchstart.lhpMIV', {'_this' : this}, this.mousedownHandler);
                this.$vr.bind('touchend.lhpMIV', {'_this' : this}, this.mouseupHandler);
                this.$img.bind('touchstart.lhpMIV', {'_this' : this}, this.mouseclickHandler);
            } else {
                this.$vr.bind('mouseenter.lhpMIV', {'_this' : this}, this.mouseenterHandler);
                this.$vr.bind('mousedown.lhpMIV', {'_this' : this}, this.mousedownHandler);
                this.$mapHol.bind('mouseup.lhpMIV', {'_this' : this}, this.mouseupHandler);
                this.$mapHol.bind('mouseleave.lhpMIV', {'_this' : this}, this.mouseupHandler);
                this.$img.bind('click.lhpMIV', {'_this' : this}, this.mouseclickHandler);
            }
        }
        //mouse handlers
        Map.prototype.mouseenterHandler = function (e) {
            e.data._this.$vr.removeClass('lhp_cursor_drag').addClass('lhp_cursor_hand');
        }
        Map.prototype.mousedownHandler = function (e) {
            var _this = e.data._this;

            _this.$mainHolder.unbind('mivChange.lhpMIV', _this.mivChangeHandler);

            if(_this.isTouchDev) {
                _this.$mapHol.unbind('touchmove.lhpMIV', _this.mousemoveHandler).bind('touchmove.lhpMIV', {'_this' : _this}, _this.mousemoveHandler);
            } else {
                _this.$vr.removeClass('lhp_cursor_hand').addClass('lhp_cursor_drag');
                _this.$mapHol.unbind('mousemove.lhpMIV', _this.mousemoveHandler).bind('mousemove.lhpMIV', {'_this' : _this}, _this.mousemoveHandler);
            }

            _this.$vr.unbind('mouseenter.lhpMIV', _this.mouseenterHandler);
            _this.lastMousePageCoor = contactPointsList(e)[0];
            _this.$vr.addClass('lhp_miv_map_vr_over');
            e.preventDefault();
        }
        Map.prototype.mousemoveHandler = function (e) {
            var _this = e.data._this;

            if(_this.isTouchDev) {
                _this.$mapHol.unbind({'touchend.lhpMIV' : _this.stopDraggingHandler}).bind('touchend.lhpMIV' , {'_this' : _this}, _this.stopDraggingHandler);
            } else {
                _this.$mapHol.unbind({'mouseup.lhpMIV' : _this.stopDraggingHandler}).bind('mouseup.lhpMIV' , {'_this' : _this}, _this.stopDraggingHandler);
                _this.$mapHol.unbind({'mouseleave.lhpMIV' : _this.stopDraggingHandler}).bind('mouseleave.lhpMIV' , {'_this' : _this}, _this.stopDraggingHandler);
            }

            _this.dragging(e);
            e.preventDefault();
        }
        Map.prototype.mouseupHandler = function (e) {
            var _this = e.data._this;
            _this.$mapHol.unbind('touchmove.lhpMIV', _this.mousemoveHandler);
            _this.$mapHol.unbind('mousemove.lhpMIV', _this.mousemoveHandler);
            _this.$mainHolder.unbind('mivChange.lhpMIV', _this.mivChangeHandler).bind('mivChange.lhpMIV', {'_this' : _this}, _this.mivChangeHandler);
            
            if(!_this.isTouchDev) {
                _this.$vr.removeClass('lhp_cursor_drag').addClass('lhp_cursor_hand');
                _this.$vr.unbind('mouseenter.lhpMIV', _this.mouseenterHandler).bind('mouseenter.lhpMIV', {'_this' : _this}, _this.mouseenterHandler);
            }
            
            _this.$vr.removeClass('lhp_miv_map_vr_over');
        }
        Map.prototype.mouseclickHandler = function (e) {
            var _this = e.data._this,
            mousePageCoor = contactPointsList(e)[0],
            mapHolOffset = _this.$mapHol.offset(),
            x = (mousePageCoor.x - mapHolOffset.left) * _this.sett.mainImgWidth / _this.$mapWrappHol.width(),
            y = (mousePageCoor.y - mapHolOffset.top) * _this.sett.mainImgHeight / _this.$mapWrappHol.height();

            _this.$mainHolder.lhpMegaImgViewer('setPosition', x, y)
        }
        //changers
        Map.prototype.dragging = function (e) {
            var mousePageCoor = contactPointsList(e)[0],
            draggShftX = mousePageCoor.x - this.lastMousePageCoor.x,
            draggShftY = mousePageCoor.y - this.lastMousePageCoor.y,
            contentHolPos = this.$vr.position(),
            targetX = contentHolPos.left + draggShftX,
            targetY = contentHolPos.top + draggShftY,
            safeTarget = this.getSafeTarget(targetX, targetY, draggShftX, draggShftY);

            this.$vr.css({'left' : safeTarget.x, 'top' : safeTarget.y});              
            this.lastMousePageCoor = mousePageCoor;
            this.mainHolderSetPosition(safeTarget.x, safeTarget.y);
        }
        Map.prototype.stopDraggingHandler = function (e) {
            var _this = e.data._this;
            _this.$mapHol.unbind({'touchend.lhpMIV' : _this.stopDraggingHandler});
            _this.$mapHol.unbind({'mouseup.lhpMIV' : _this.stopDraggingHandler});
            _this.$mapHol.unbind({'mouseleave.lhpMIV' : _this.stopDraggingHandler});
        }
        Map.prototype.getSafeTarget = function (targetX, targetY, moveDirectX, moveDirectY) {
            var xMin = 0, yMin = 0,
            xMax = this.$mapWrappHol.width() - this.$vr.width(),
            yMax = this.$mapWrappHol.height() - this.$vr.height();

            /*Y*/
            if((moveDirectY < 0) && (targetY < yMin)) { //move up limit
                targetY = yMin;
            } else if((moveDirectY > 0) && (targetY > yMax)) { // move down limit
                targetY = yMax;
            }

            /*X*/
            if((moveDirectX < 0) && (targetX < xMin)) { //move left limit
                targetX = xMin;
            } else if((moveDirectX > 0) && (targetX > xMax)) { //move right limit 
                targetX = xMax;
            }

            return {x : targetX, y : targetY};
        }
        Map.prototype.mainHolderSetPosition = function (vrX, vrY) {
            var x = (vrX + this.$vr.width()/2) * this.sett.mainImgWidth / this.$mapWrappHol.width(),
            y = (vrY + this.$vr.height()/2) * this.sett.mainImgHeight / this.$mapWrappHol.height();

            this.$mainHolder.lhpMegaImgViewer('setPosition', x, y, null, true);
        }
        Map.prototype.mivChangeHandler = function (e) {
            var _this = e.data._this,
            mapW = _this.$mapWrappHol.width(),
            mapH = _this.$mapWrappHol.height(),
            vrW = Math.round(mapW * ((e.wPropViewpContent > 1) ? 1 : e.wPropViewpContent)),
            vrH = Math.round(mapH * ((e.hPropViewpContent > 1) ? 1 : e.hPropViewpContent)),
            vrX = Math.round((mapW / _this.sett.mainImgWidth) * e.xPosInCenter - (vrW / 2)),
            vrY = Math.round((mapH / _this.sett.mainImgHeight) * e.yPosInCenter - (vrH / 2));

            _this.$vr.css({'width' : vrW, 'height' : vrH, 'left' : vrX, 'top' : vrY});
        }
        /**/
        
        /*markers*/
        var Markers = function ($mainHolder, $contentHol, containerId, isTouchDev, popupShowAction, startScale) {
            this.$mainHolder = $mainHolder;
            this.$contentHol = $contentHol;
            this.containerId = containerId;
            this.mClass = 'lhp_miv_hotspot';
            this.mInnClass = 'lhp_miv_marker';
            this.pClass = 'lhp_miv_popup';
            this.isTouchDev = isTouchDev;
            this.markers = [];
            this.popups = [];
            this.currShowPopup = null;
            this.popupShowAction = popupShowAction;
            this.startScale = startScale;

        }
        Markers.prototype.ini = function () {
            var _this = this,
            e;

            $('#' + this.containerId).find('.' + this.mClass).each(function(){
                _this.addMarker($(this).clone(true, true));
            });

            this.$mainHolder.bind('mivChange.lhpMIV', {'_this' : this}, this.mivChangeHandler); 
            
            if(this.startScale == 1) {
                this.positionsMarkers(1);
            }
        }
        Markers.prototype.destroy = function () {
            var i;

            for(i in this.markers) {
                this.markers[i].destroy();
            }

            for(i in this.popups) {
                this.popups[i].destroy();
            }

            this.$mainHolder = null;
            this.$contentHol = null;
            this.markers = null;
            this.popups = null;
        }
        Markers.prototype.addMarker = function ($m) {
            var id = 0, 
            x = 0, 
            y = 0, 
            visibleScale = 0,
            url,
            marker,
            popup,
            p;

            if($m.attr('data-id')) {
                id = $m.attr('data-id');
            }

            if($m.attr('data-x')) {
                x = parseInt($m.attr('data-x'));
            }

            if($m.attr('data-y')) {
                y = parseInt($m.attr('data-y'));
            }

            if($m.attr('data-visible-scale')) {
                visibleScale = parseFloat($m.attr('data-visible-scale'));
            }

            if($m.attr('data-url')) {
                url = $m.attr('data-url');
            }

            p = $m.find('.'+this.pClass).remove()[0];

            /*marker*/
            this.$contentHol.append($m);
            marker = new Marker(this, id, x, y, visibleScale, url, $m);
            this.markers.push(marker);
            /**/

            /*popup window*/
            if(p) {
                this.$contentHol.append(p);
                popup = new Popup(id, $(p), marker);
                popup.ini();
                this.popups.push(popup);
                marker.popup = popup;
            }
            /**/

            marker.ini();
        }
        Markers.prototype.mivChangeHandler = function (e) {
            var _this = e.data._this;

            if(e.isScaled) {
                _this.positionsMarkers(e.scale);
                _this.positionsPopup();
            } else {
                _this.positionsPopup();
            }
        }
        Markers.prototype.positionsMarkers = function (inScale) {
            var i, marker;

            for(i in this.markers) {
                marker = this.markers[i];
                
                if(marker.positions)
                    marker.positions(inScale);
                    
                if(marker.visibility)
                    marker.visibility(inScale);
            }       
        }
        Markers.prototype.positionsPopup = function () {
            if(this.currShowPopup) {
                this.currShowPopup.positions();
            }
        }
        Markers.prototype.getLimit = function () {
            var contentHolPos = this.$contentHol.position(),
            xMin = -contentHolPos.left,
            xMax = xMin + this.$mainHolder.width(),
            yMin = -contentHolPos.top,
            yMax = yMin + this.$mainHolder.height();

            return {'xMin' : xMin, 'xMax' : xMax, 'yMin' : yMin, 'yMax' : yMax};
        }
        Markers.prototype.showPopup = function (popup) {

            if(!this.currShowPopup) {
                this.currShowPopup = popup;
                this.currShowPopup.show();
                this.currShowPopup.positions();
                return;
            }

            if(this.currShowPopup && this.currShowPopup != popup) {
                this.hidePopup(this.currShowPopup);
                this.currShowPopup = popup;
                this.currShowPopup.show();
                this.currShowPopup.positions();
            }
        }
        Markers.prototype.hidePopup = function (popup) {

            if(this.currShowPopup && this.currShowPopup == popup) {
                this.currShowPopup.hide();
                this.currShowPopup = null;
            }
        }
        /**/

        /*marker*/
        var Marker = function (markers, id, x, y, visibleScale, url, $m) {
            this.markers = markers;
            this.id = id;
            this.x = x;
            this.y = y;
            this.visibleScale = visibleScale;
            this.url = url;
            this.$m = $m;
            this.visible = false;
            this.popup = null;
            this.popupClose = null;
        }
        Marker.prototype.ini = function () {
            this.style();
            this.positions(1);

            if(this.url) {
                this.addInteractivityUrl();
            }

            if(this.popup) {
                this.popupClose = this.popup.addClose();
                this.addPopupAction();
            } else {
                if(this.markers.popupShowAction == 'rollover')
                    this.addPopupActionNull();
            }
        }
        Marker.prototype.destroy = function () {
            this.getInn().unbind('.lhpMIV');
            
            if(this.popup) {
                this.popupClose.unbind('.lhpMIV');
                this.popupClose = null;
                this.popup = null;
            }

            this.$m = null;
            this.markers = null;
        }
        Marker.prototype.getInn = function () {
            return this.$m.find('.'+this.markers.mInnClass);
        }
        Marker.prototype.getSize = function () {
            return {'w' : this.getInn().width(), 'h' : this.getInn().height()};
        }
        Marker.prototype.getEdges = function () {
            return this.findEdges();
        }
        Marker.prototype.findEdges = function () {
            var mInnOff = this.getInn().offset(),
            mainHolOff = this.markers.$mainHolder.offset(),
            contentHolPos = this.markers.$contentHol.position(),
            contentL = contentHolPos.left,
            contentT = contentHolPos.top,
            mSize = this.getSize(),
            l = mInnOff.left - contentL - mainHolOff.left,
            r = l + mSize.w,
            t = mInnOff.top - contentT - mainHolOff.top,
            b = t + mSize.h;

            return({'L' : l, 'R' : r, 'T' : t, 'B' : b});
        }
        Marker.prototype.getLimit = function () {
            return this.markers.getLimit();
        }
        Marker.prototype.style = function () {
            var css = {'position' : 'absolute',
                        'z-index' : '2',
                        'display' : 'none'};

            this.$m.css(css);
            this.$m.css('height', this.$m.height());
        }
        Marker.prototype.positions = function (inScale) {
            var x = Math.round(this.x * inScale),
            y = Math.round(this.y * inScale);

            this.$m.css({'left' : x, 'top' : y});
        }
        Marker.prototype.visibility = function (inScale) {
            if(inScale >= this.visibleScale) {
                if(!this.visible) this.$m.stop(true, true).fadeIn(300);
                this.visible = true;
            } else {
                if(this.visible) this.$m.fadeOut(300);
                this.visible = false;
                this.markers.hidePopup(this.popup);
            }
        }
        Marker.prototype.addInteractivityUrl = function () {
            this.getInn().css('cursor', 'pointer');
            this.getInn().bind( ((this.markers.isTouchDev) ? 'touchend.lhpMIV' : 'mousedown.lhpMIV'), {'_this' : this}, this.clickHandlerUrl);
        }
        Marker.prototype.clickHandlerUrl = function (e) {
            var _this = e.data._this

            if(_this.url) {
                window.location = _this.url;
            }

            e.stopPropagation();
        }
        Marker.prototype.addPopupAction = function () {

            if(this.markers.popupShowAction == 'click') {
                this.getInn().bind( ((this.markers.isTouchDev) ? 'touchend.lhpMIV' : 'mousedown.lhpMIV'), {'_this' : this}, this.showPopup);
                this.getInn().css('cursor', 'pointer');
            } else {
                this.getInn().bind( ((this.markers.isTouchDev) ? 'touchend.lhpMIV' : 'mouseenter.lhpMIV'), {'_this' : this}, this.showPopup);
            }

            this.popupClose.bind( ((this.markers.isTouchDev) ? 'touchend.lhpMIV' : 'mousedown.lhpMIV'), {'_this' : this}, this.hidePopup);

        }
        Marker.prototype.addPopupActionNull = function () {
            this.getInn().bind( ((this.markers.isTouchDev) ? 'touchend.lhpMIV' : 'mouseenter.lhpMIV'), {'_this' : this}, this.showPopup);
        }
        Marker.prototype.showPopup = function (e) {
            var _this = e.data._this;

            _this.markers.showPopup(_this.popup);
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
        Marker.prototype.hidePopup = function (e) {
            var _this = e.data._this;

            _this.markers.hidePopup(_this.popup);
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
        /**/

        /*popup*/
        var Popup = function (id, $p, marker) {
            this.id = id;
            this.$p = $p;
            this.marker = marker;
            this.posHor = this.posHC;
            this.posVer = this.posVT;
            this.$closeHolder = null;
        }
        Popup.prototype.ini = function () {

            /*positioning type*/
            if(this.$p.hasClass('pos-TL')) {
                this.posHor = this.posHL;
                this.posVer = this.posVT;
            } else if(this.$p.hasClass('pos-T')) {
                this.posHor = this.posHC;
                this.posVer = this.posVT;
            } else if(this.$p.hasClass('pos-TR')) {
                this.posHor = this.posHR;
                this.posVer = this.posVT;
            } else if(this.$p.hasClass('pos-L')) {
                this.posHor = this.posHL;
                this.posVer = this.posVC;
            } else if(this.$p.hasClass('pos-R')) {
                this.posHor = this.posHR;
                this.posVer = this.posVC;
            } else if(this.$p.hasClass('pos-BL')) {
                this.posHor = this.posHL;
                this.posVer = this.posVB;
            } else if(this.$p.hasClass('pos-B')) {
                this.posHor = this.posHC;
                this.posVer = this.posVB;
            } else if(this.$p.hasClass('pos-BR')) {
                this.posHor = this.posHR;
                this.posVer = this.posVB;
            }
            /**/
            
            //this.$p.bind('mousedown.lhpMIV touchmove.lhpMIV mouseenter.lhpMIV mouseleave.lhpMIV mousewheel.lhpMIV', function(e){
            this.$p.bind('mousewheel.lhpGIV', function(e){
                e.stopPropagation();
                return false;
            });

            this.style();
            this.positions(1);
        }
        Popup.prototype.destroy = function () {
            this.$p = null;
            this.marker = null;
        }
        Popup.prototype.style = function () {
            var css = {'display' : 'none',
                        'position' : 'absolute',
                        'z-index' : '3'};

            this.$p.css(css);
            this.$p.css('height', this.$p.height());
        }
        Popup.prototype.addClose = function () {
            this.$closeHolder = $('<div class="lhp_miv_popup_close"></div>');

            this.$closeHolder.hover(
                function () { $(this).css('opacity', .7); }, 
                function () { $(this).css('opacity', 1); }
            );

            this.$p.append(this.$closeHolder);
            return this.$closeHolder;
        }
        Popup.prototype.getSize = function () {
            return {'w' : this.$p.width(), 'h' : this.$p.height()};
        }
        Popup.prototype.positions = function () {
            var mEdges = this.marker.getEdges(),
            x = this.posHor(mEdges), 
            y = this.posVer(mEdges),
            limit = this.marker.getLimit(),
            w = this.$p.width(),
            h = this.$p.height();

            /*X*/
            if(x < limit.xMin) {
                x = limit.xMin;
            } else if (x+w > limit.xMax) {
                x = limit.xMax - w;
            }

            /*Y*/
            if(y < limit.yMin) {
                y = limit.yMin;
            } else if (y+h > limit.yMax) {
                y = limit.yMax - h;
            }

            this.$p.css({'left' : x, 'top' : y});
        }
        Popup.prototype.posVT = function (mEdges) {
            return Math.round(mEdges.T) - this.$p.height();
        }
        Popup.prototype.posVC = function (mEdges) {
            return Math.round(mEdges.T + (mEdges.B - mEdges.T)/2) - this.$p.height()/2;
        }
        Popup.prototype.posVB = function (mEdges) {
            return Math.round(mEdges.B);
        }
        Popup.prototype.posHL = function (mEdges) {
            return Math.round(mEdges.L) - this.$p.width();
        }
        Popup.prototype.posHC = function (mEdges) {
            return Math.round(mEdges.L + (mEdges.R - mEdges.L)/2) - this.$p.width()/2;
        }
        Popup.prototype.posHR = function (mEdges) {
            return Math.round(mEdges.R);
        }
        Popup.prototype.show = function () {
            this.$p.fadeIn(300);
        }
        Popup.prototype.hide = function () {
            this.$p.stop().clearQueue().fadeOut(100);
        }
        /**/
        
        function contactPointsList(e) {
            var i,
                r = [],
                originalEvent = e.originalEvent,
                gesture = e.gesture;
                
            if(originalEvent && originalEvent.changedTouches) {
                for(i=0; i<originalEvent.changedTouches.length; i++) {
                    r.push({
                        x : originalEvent.changedTouches[i].pageX, 
                        y : originalEvent.changedTouches[i].pageY
                    });
                }
            } else if(gesture && gesture.touches) {
                for(i=0; i<gesture.touches.length; i++) {
                    r.push({
                        x : gesture.touches[i].pageX, 
                        y : gesture.touches[i].pageY
                    });
                }
            } else {
                r.push({
                        x : e.pageX, 
                        y : e.pageY
                    });
            }
            
            return r;
        }

    })(jQuery);
    /*!
     * Flickity PACKAGED v0.1.0
     * Touch, responsive, flickable galleries
     * http://flickity.metafizzy.co
     * Copyright 2015 Metafizzy
     */

    /**
     * Bridget makes jQuery widgets
     * v1.1.0
     * MIT license
     */

    ( function( window ) {



    // -------------------------- utils -------------------------- //

    var slice = Array.prototype.slice;

    function noop() {}

    // -------------------------- definition -------------------------- //

    function defineBridget( $ ) {

    // bail if no jQuery
    if ( !$ ) {
      return;
    }

    // -------------------------- addOptionMethod -------------------------- //

    /**
     * adds option method -> $().plugin('option', {...})
     * @param {Function} PluginClass - constructor class
     */
    function addOptionMethod( PluginClass ) {
      // don't overwrite original option method
      if ( PluginClass.prototype.option ) {
        return;
      }

      // option setter
      PluginClass.prototype.option = function( opts ) {
        // bail out if not an object
        if ( !$.isPlainObject( opts ) ){
          return;
        }
        this.options = $.extend( true, this.options, opts );
      };
    }

    // -------------------------- plugin bridge -------------------------- //

    // helper function for logging errors
    // $.error breaks jQuery chaining
    var logError = typeof console === 'undefined' ? noop :
      function( message ) {
        console.error( message );
      };

    /**
     * jQuery plugin bridge, access methods like $elem.plugin('method')
     * @param {String} namespace - plugin name
     * @param {Function} PluginClass - constructor class
     */
    function bridge( namespace, PluginClass ) {
      // add to jQuery fn namespace
      $.fn[ namespace ] = function( options ) {
        if ( typeof options === 'string' ) {
          // call plugin method when first argument is a string
          // get arguments for method
          var args = slice.call( arguments, 1 );

          for ( var i=0, len = this.length; i < len; i++ ) {
            var elem = this[i];
            var instance = $.data( elem, namespace );
            if ( !instance ) {
              logError( "cannot call methods on " + namespace + " prior to initialization; " +
                "attempted to call '" + options + "'" );
              continue;
            }
            if ( !$.isFunction( instance[options] ) || options.charAt(0) === '_' ) {
              logError( "no such method '" + options + "' for " + namespace + " instance" );
              continue;
            }

            // trigger method with arguments
            var returnValue = instance[ options ].apply( instance, args );

            // break look and return first value if provided
            if ( returnValue !== undefined ) {
              return returnValue;
            }
          }
          // return this if no return value
          return this;
        } else {
          return this.each( function() {
            var instance = $.data( this, namespace );
            if ( instance ) {
              // apply options & init
              instance.option( options );
              instance._init();
            } else {
              // initialize new instance
              instance = new PluginClass( this, options );
              $.data( this, namespace, instance );
            }
          });
        }
      };

    }

    // -------------------------- bridget -------------------------- //

    /**
     * converts a Prototypical class into a proper jQuery plugin
     *   the class must have a ._init method
     * @param {String} namespace - plugin name, used in $().pluginName
     * @param {Function} PluginClass - constructor class
     */
    $.bridget = function( namespace, PluginClass ) {
      addOptionMethod( PluginClass );
      bridge( namespace, PluginClass );
    };

    return $.bridget;

    }

    // transport
    if ( typeof define === 'function' && define.amd ) {
      // AMD
      define( 'jquery-bridget/jquery.bridget',[ 'jquery' ], defineBridget );
    } else if ( typeof exports === 'object' ) {
      defineBridget( require('jquery') );
    } else {
      // get jquery from browser global
      defineBridget( window.jQuery );
    }

    })( window );

    /*!
     * classie v1.0.1
     * class helper functions
     * from bonzo https://github.com/ded/bonzo
     * MIT license
     * 
     * classie.has( elem, 'my-class' ) -> true/false
     * classie.add( elem, 'my-new-class' )
     * classie.remove( elem, 'my-unwanted-class' )
     * classie.toggle( elem, 'my-class' )
     */

    /*jshint browser: true, strict: true, undef: true, unused: true */
    /*global define: false, module: false */

    ( function( window ) {



    // class helper functions from bonzo https://github.com/ded/bonzo

    function classReg( className ) {
      return new RegExp("(^|\\s+)" + className + "(\\s+|$)");
    }

    // classList support for class management
    // altho to be fair, the api sucks because it won't accept multiple classes at once
    var hasClass, addClass, removeClass;

    if ( 'classList' in document.documentElement ) {
      hasClass = function( elem, c ) {
        return elem.classList.contains( c );
      };
      addClass = function( elem, c ) {
        elem.classList.add( c );
      };
      removeClass = function( elem, c ) {
        elem.classList.remove( c );
      };
    }
    else {
      hasClass = function( elem, c ) {
        return classReg( c ).test( elem.className );
      };
      addClass = function( elem, c ) {
        if ( !hasClass( elem, c ) ) {
          elem.className = elem.className + ' ' + c;
        }
      };
      removeClass = function( elem, c ) {
        elem.className = elem.className.replace( classReg( c ), ' ' );
      };
    }

    function toggleClass( elem, c ) {
      var fn = hasClass( elem, c ) ? removeClass : addClass;
      fn( elem, c );
    }

    var classie = {
      // full names
      hasClass: hasClass,
      addClass: addClass,
      removeClass: removeClass,
      toggleClass: toggleClass,
      // short names
      has: hasClass,
      add: addClass,
      remove: removeClass,
      toggle: toggleClass
    };

    // transport
    if ( typeof define === 'function' && define.amd ) {
      // AMD
      define( 'classie/classie',classie );
    } else if ( typeof exports === 'object' ) {
      // CommonJS
      module.exports = classie;
    } else {
      // browser global
      window.classie = classie;
    }

    })( window );

    /*!
     * EventEmitter v4.2.11 - git.io/ee
     * Unlicense - http://unlicense.org/
     * Oliver Caldwell - http://oli.me.uk/
     * @preserve
     */

    ;(function () {
        

        /**
         * Class for managing events.
         * Can be extended to provide event functionality in other classes.
         *
         * @class EventEmitter Manages event registering and emitting.
         */
        function EventEmitter() {}

        // Shortcuts to improve speed and size
        var proto = EventEmitter.prototype;
        var exports = this;
        var originalGlobalValue = exports.EventEmitter;

        /**
         * Finds the index of the listener for the event in its storage array.
         *
         * @param {Function[]} listeners Array of listeners to search through.
         * @param {Function} listener Method to look for.
         * @return {Number} Index of the specified listener, -1 if not found
         * @api private
         */
        function indexOfListener(listeners, listener) {
            var i = listeners.length;
            while (i--) {
                if (listeners[i].listener === listener) {
                    return i;
                }
            }

            return -1;
        }

        /**
         * Alias a method while keeping the context correct, to allow for overwriting of target method.
         *
         * @param {String} name The name of the target method.
         * @return {Function} The aliased method
         * @api private
         */
        function alias(name) {
            return function aliasClosure() {
                return this[name].apply(this, arguments);
            };
        }

        /**
         * Returns the listener array for the specified event.
         * Will initialise the event object and listener arrays if required.
         * Will return an object if you use a regex search. The object contains keys for each matched event. So /ba[rz]/ might return an object containing bar and baz. But only if you have either defined them with defineEvent or added some listeners to them.
         * Each property in the object response is an array of listener functions.
         *
         * @param {String|RegExp} evt Name of the event to return the listeners from.
         * @return {Function[]|Object} All listener functions for the event.
         */
        proto.getListeners = function getListeners(evt) {
            var events = this._getEvents();
            var response;
            var key;

            // Return a concatenated array of all matching events if
            // the selector is a regular expression.
            if (evt instanceof RegExp) {
                response = {};
                for (key in events) {
                    if (events.hasOwnProperty(key) && evt.test(key)) {
                        response[key] = events[key];
                    }
                }
            }
            else {
                response = events[evt] || (events[evt] = []);
            }

            return response;
        };

        /**
         * Takes a list of listener objects and flattens it into a list of listener functions.
         *
         * @param {Object[]} listeners Raw listener objects.
         * @return {Function[]} Just the listener functions.
         */
        proto.flattenListeners = function flattenListeners(listeners) {
            var flatListeners = [];
            var i;

            for (i = 0; i < listeners.length; i += 1) {
                flatListeners.push(listeners[i].listener);
            }

            return flatListeners;
        };

        /**
         * Fetches the requested listeners via getListeners but will always return the results inside an object. This is mainly for internal use but others may find it useful.
         *
         * @param {String|RegExp} evt Name of the event to return the listeners from.
         * @return {Object} All listener functions for an event in an object.
         */
        proto.getListenersAsObject = function getListenersAsObject(evt) {
            var listeners = this.getListeners(evt);
            var response;

            if (listeners instanceof Array) {
                response = {};
                response[evt] = listeners;
            }

            return response || listeners;
        };

        /**
         * Adds a listener function to the specified event.
         * The listener will not be added if it is a duplicate.
         * If the listener returns true then it will be removed after it is called.
         * If you pass a regular expression as the event name then the listener will be added to all events that match it.
         *
         * @param {String|RegExp} evt Name of the event to attach the listener to.
         * @param {Function} listener Method to be called when the event is emitted. If the function returns true then it will be removed after calling.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.addListener = function addListener(evt, listener) {
            var listeners = this.getListenersAsObject(evt);
            var listenerIsWrapped = typeof listener === 'object';
            var key;

            for (key in listeners) {
                if (listeners.hasOwnProperty(key) && indexOfListener(listeners[key], listener) === -1) {
                    listeners[key].push(listenerIsWrapped ? listener : {
                        listener: listener,
                        once: false
                    });
                }
            }

            return this;
        };

        /**
         * Alias of addListener
         */
        proto.on = alias('addListener');

        /**
         * Semi-alias of addListener. It will add a listener that will be
         * automatically removed after its first execution.
         *
         * @param {String|RegExp} evt Name of the event to attach the listener to.
         * @param {Function} listener Method to be called when the event is emitted. If the function returns true then it will be removed after calling.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.addOnceListener = function addOnceListener(evt, listener) {
            return this.addListener(evt, {
                listener: listener,
                once: true
            });
        };

        /**
         * Alias of addOnceListener.
         */
        proto.once = alias('addOnceListener');

        /**
         * Defines an event name. This is required if you want to use a regex to add a listener to multiple events at once. If you don't do this then how do you expect it to know what event to add to? Should it just add to every possible match for a regex? No. That is scary and bad.
         * You need to tell it what event names should be matched by a regex.
         *
         * @param {String} evt Name of the event to create.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.defineEvent = function defineEvent(evt) {
            this.getListeners(evt);
            return this;
        };

        /**
         * Uses defineEvent to define multiple events.
         *
         * @param {String[]} evts An array of event names to define.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.defineEvents = function defineEvents(evts) {
            for (var i = 0; i < evts.length; i += 1) {
                this.defineEvent(evts[i]);
            }
            return this;
        };

        /**
         * Removes a listener function from the specified event.
         * When passed a regular expression as the event name, it will remove the listener from all events that match it.
         *
         * @param {String|RegExp} evt Name of the event to remove the listener from.
         * @param {Function} listener Method to remove from the event.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.removeListener = function removeListener(evt, listener) {
            var listeners = this.getListenersAsObject(evt);
            var index;
            var key;

            for (key in listeners) {
                if (listeners.hasOwnProperty(key)) {
                    index = indexOfListener(listeners[key], listener);

                    if (index !== -1) {
                        listeners[key].splice(index, 1);
                    }
                }
            }

            return this;
        };

        /**
         * Alias of removeListener
         */
        proto.off = alias('removeListener');

        /**
         * Adds listeners in bulk using the manipulateListeners method.
         * If you pass an object as the second argument you can add to multiple events at once. The object should contain key value pairs of events and listeners or listener arrays. You can also pass it an event name and an array of listeners to be added.
         * You can also pass it a regular expression to add the array of listeners to all events that match it.
         * Yeah, this function does quite a bit. That's probably a bad thing.
         *
         * @param {String|Object|RegExp} evt An event name if you will pass an array of listeners next. An object if you wish to add to multiple events at once.
         * @param {Function[]} [listeners] An optional array of listener functions to add.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.addListeners = function addListeners(evt, listeners) {
            // Pass through to manipulateListeners
            return this.manipulateListeners(false, evt, listeners);
        };

        /**
         * Removes listeners in bulk using the manipulateListeners method.
         * If you pass an object as the second argument you can remove from multiple events at once. The object should contain key value pairs of events and listeners or listener arrays.
         * You can also pass it an event name and an array of listeners to be removed.
         * You can also pass it a regular expression to remove the listeners from all events that match it.
         *
         * @param {String|Object|RegExp} evt An event name if you will pass an array of listeners next. An object if you wish to remove from multiple events at once.
         * @param {Function[]} [listeners] An optional array of listener functions to remove.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.removeListeners = function removeListeners(evt, listeners) {
            // Pass through to manipulateListeners
            return this.manipulateListeners(true, evt, listeners);
        };

        /**
         * Edits listeners in bulk. The addListeners and removeListeners methods both use this to do their job. You should really use those instead, this is a little lower level.
         * The first argument will determine if the listeners are removed (true) or added (false).
         * If you pass an object as the second argument you can add/remove from multiple events at once. The object should contain key value pairs of events and listeners or listener arrays.
         * You can also pass it an event name and an array of listeners to be added/removed.
         * You can also pass it a regular expression to manipulate the listeners of all events that match it.
         *
         * @param {Boolean} remove True if you want to remove listeners, false if you want to add.
         * @param {String|Object|RegExp} evt An event name if you will pass an array of listeners next. An object if you wish to add/remove from multiple events at once.
         * @param {Function[]} [listeners] An optional array of listener functions to add/remove.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.manipulateListeners = function manipulateListeners(remove, evt, listeners) {
            var i;
            var value;
            var single = remove ? this.removeListener : this.addListener;
            var multiple = remove ? this.removeListeners : this.addListeners;

            // If evt is an object then pass each of its properties to this method
            if (typeof evt === 'object' && !(evt instanceof RegExp)) {
                for (i in evt) {
                    if (evt.hasOwnProperty(i) && (value = evt[i])) {
                        // Pass the single listener straight through to the singular method
                        if (typeof value === 'function') {
                            single.call(this, i, value);
                        }
                        else {
                            // Otherwise pass back to the multiple function
                            multiple.call(this, i, value);
                        }
                    }
                }
            }
            else {
                // So evt must be a string
                // And listeners must be an array of listeners
                // Loop over it and pass each one to the multiple method
                i = listeners.length;
                while (i--) {
                    single.call(this, evt, listeners[i]);
                }
            }

            return this;
        };

        /**
         * Removes all listeners from a specified event.
         * If you do not specify an event then all listeners will be removed.
         * That means every event will be emptied.
         * You can also pass a regex to remove all events that match it.
         *
         * @param {String|RegExp} [evt] Optional name of the event to remove all listeners for. Will remove from every event if not passed.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.removeEvent = function removeEvent(evt) {
            var type = typeof evt;
            var events = this._getEvents();
            var key;

            // Remove different things depending on the state of evt
            if (type === 'string') {
                // Remove all listeners for the specified event
                delete events[evt];
            }
            else if (evt instanceof RegExp) {
                // Remove all events matching the regex.
                for (key in events) {
                    if (events.hasOwnProperty(key) && evt.test(key)) {
                        delete events[key];
                    }
                }
            }
            else {
                // Remove all listeners in all events
                delete this._events;
            }

            return this;
        };

        /**
         * Alias of removeEvent.
         *
         * Added to mirror the node API.
         */
        proto.removeAllListeners = alias('removeEvent');

        /**
         * Emits an event of your choice.
         * When emitted, every listener attached to that event will be executed.
         * If you pass the optional argument array then those arguments will be passed to every listener upon execution.
         * Because it uses `apply`, your array of arguments will be passed as if you wrote them out separately.
         * So they will not arrive within the array on the other side, they will be separate.
         * You can also pass a regular expression to emit to all events that match it.
         *
         * @param {String|RegExp} evt Name of the event to emit and execute listeners for.
         * @param {Array} [args] Optional array of arguments to be passed to each listener.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.emitEvent = function emitEvent(evt, args) {
            var listeners = this.getListenersAsObject(evt);
            var listener;
            var i;
            var key;
            var response;

            for (key in listeners) {
                if (listeners.hasOwnProperty(key)) {
                    i = listeners[key].length;

                    while (i--) {
                        // If the listener returns true then it shall be removed from the event
                        // The function is executed either with a basic call or an apply if there is an args array
                        listener = listeners[key][i];

                        if (listener.once === true) {
                            this.removeListener(evt, listener.listener);
                        }

                        response = listener.listener.apply(this, args || []);

                        if (response === this._getOnceReturnValue()) {
                            this.removeListener(evt, listener.listener);
                        }
                    }
                }
            }

            return this;
        };

        /**
         * Alias of emitEvent
         */
        proto.trigger = alias('emitEvent');

        /**
         * Subtly different from emitEvent in that it will pass its arguments on to the listeners, as opposed to taking a single array of arguments to pass on.
         * As with emitEvent, you can pass a regex in place of the event name to emit to all events that match it.
         *
         * @param {String|RegExp} evt Name of the event to emit and execute listeners for.
         * @param {...*} Optional additional arguments to be passed to each listener.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.emit = function emit(evt) {
            var args = Array.prototype.slice.call(arguments, 1);
            return this.emitEvent(evt, args);
        };

        /**
         * Sets the current value to check against when executing listeners. If a
         * listeners return value matches the one set here then it will be removed
         * after execution. This value defaults to true.
         *
         * @param {*} value The new value to check for when executing listeners.
         * @return {Object} Current instance of EventEmitter for chaining.
         */
        proto.setOnceReturnValue = function setOnceReturnValue(value) {
            this._onceReturnValue = value;
            return this;
        };

        /**
         * Fetches the current value to check against when executing listeners. If
         * the listeners return value matches this one then it should be removed
         * automatically. It will return true by default.
         *
         * @return {*|Boolean} The current value to check for or the default, true.
         * @api private
         */
        proto._getOnceReturnValue = function _getOnceReturnValue() {
            if (this.hasOwnProperty('_onceReturnValue')) {
                return this._onceReturnValue;
            }
            else {
                return true;
            }
        };

        /**
         * Fetches the events object and creates one if required.
         *
         * @return {Object} The events storage object.
         * @api private
         */
        proto._getEvents = function _getEvents() {
            return this._events || (this._events = {});
        };

        /**
         * Reverts the global {@link EventEmitter} to its previous value and returns a reference to this version.
         *
         * @return {Function} Non conflicting EventEmitter class.
         */
        EventEmitter.noConflict = function noConflict() {
            exports.EventEmitter = originalGlobalValue;
            return EventEmitter;
        };

        // Expose the class either via AMD, CommonJS or the global object
        if (typeof define === 'function' && define.amd) {
            define('eventEmitter/EventEmitter',[],function () {
                return EventEmitter;
            });
        }
        else if (typeof module === 'object' && module.exports){
            module.exports = EventEmitter;
        }
        else {
            exports.EventEmitter = EventEmitter;
        }
    }.call(this));

    /*!
     * eventie v1.0.5
     * event binding helper
     *   eventie.bind( elem, 'click', myFn )
     *   eventie.unbind( elem, 'click', myFn )
     * MIT license
     */

    /*jshint browser: true, undef: true, unused: true */
    /*global define: false, module: false */

    ( function( window ) {



    var docElem = document.documentElement;

    var bind = function() {};

    function getIEEvent( obj ) {
      var event = window.event;
      // add event.target
      event.target = event.target || event.srcElement || obj;
      return event;
    }

    if ( docElem.addEventListener ) {
      bind = function( obj, type, fn ) {
        obj.addEventListener( type, fn, false );
      };
    } else if ( docElem.attachEvent ) {
      bind = function( obj, type, fn ) {
        obj[ type + fn ] = fn.handleEvent ?
          function() {
            var event = getIEEvent( obj );
            fn.handleEvent.call( fn, event );
          } :
          function() {
            var event = getIEEvent( obj );
            fn.call( obj, event );
          };
        obj.attachEvent( "on" + type, obj[ type + fn ] );
      };
    }

    var unbind = function() {};

    if ( docElem.removeEventListener ) {
      unbind = function( obj, type, fn ) {
        obj.removeEventListener( type, fn, false );
      };
    } else if ( docElem.detachEvent ) {
      unbind = function( obj, type, fn ) {
        obj.detachEvent( "on" + type, obj[ type + fn ] );
        try {
          delete obj[ type + fn ];
        } catch ( err ) {
          // can't delete window object properties
          obj[ type + fn ] = undefined;
        }
      };
    }

    var eventie = {
      bind: bind,
      unbind: unbind
    };

    // ----- module definition ----- //

    if ( typeof define === 'function' && define.amd ) {
      // AMD
      define( 'eventie/eventie',eventie );
    } else if ( typeof exports === 'object' ) {
      // CommonJS
      module.exports = eventie;
    } else {
      // browser global
      window.eventie = eventie;
    }

    })( this );

    /*!
     * getStyleProperty v1.0.4
     * original by kangax
     * http://perfectionkills.com/feature-testing-css-properties/
     * MIT license
     */

    /*jshint browser: true, strict: true, undef: true */
    /*global define: false, exports: false, module: false */

    ( function( window ) {



    var prefixes = 'Webkit Moz ms Ms O'.split(' ');
    var docElemStyle = document.documentElement.style;

    function getStyleProperty( propName ) {
      if ( !propName ) {
        return;
      }

      // test standard property first
      if ( typeof docElemStyle[ propName ] === 'string' ) {
        return propName;
      }

      // capitalize
      propName = propName.charAt(0).toUpperCase() + propName.slice(1);

      // test vendor specific properties
      var prefixed;
      for ( var i=0, len = prefixes.length; i < len; i++ ) {
        prefixed = prefixes[i] + propName;
        if ( typeof docElemStyle[ prefixed ] === 'string' ) {
          return prefixed;
        }
      }
    }

    // transport
    if ( typeof define === 'function' && define.amd ) {
      // AMD
      define( 'get-style-property/get-style-property',[],function() {
        return getStyleProperty;
      });
    } else if ( typeof exports === 'object' ) {
      // CommonJS for Component
      module.exports = getStyleProperty;
    } else {
      // browser global
      window.getStyleProperty = getStyleProperty;
    }

    })( window );

    /*!
     * getSize v1.2.2
     * measure size of elements
     * MIT license
     */

    /*jshint browser: true, strict: true, undef: true, unused: true */
    /*global define: false, exports: false, require: false, module: false, console: false */

    ( function( window, undefined ) {



    // -------------------------- helpers -------------------------- //

    // get a number from a string, not a percentage
    function getStyleSize( value ) {
      var num = parseFloat( value );
      // not a percent like '100%', and a number
      var isValid = value.indexOf('%') === -1 && !isNaN( num );
      return isValid && num;
    }

    function noop() {}

    var logError = typeof console === 'undefined' ? noop :
      function( message ) {
        console.error( message );
      };

    // -------------------------- measurements -------------------------- //

    var measurements = [
      'paddingLeft',
      'paddingRight',
      'paddingTop',
      'paddingBottom',
      'marginLeft',
      'marginRight',
      'marginTop',
      'marginBottom',
      'borderLeftWidth',
      'borderRightWidth',
      'borderTopWidth',
      'borderBottomWidth'
    ];

    function getZeroSize() {
      var size = {
        width: 0,
        height: 0,
        innerWidth: 0,
        innerHeight: 0,
        outerWidth: 0,
        outerHeight: 0
      };
      for ( var i=0, len = measurements.length; i < len; i++ ) {
        var measurement = measurements[i];
        size[ measurement ] = 0;
      }
      return size;
    }



    function defineGetSize( getStyleProperty ) {

    // -------------------------- setup -------------------------- //

    var isSetup = false;

    var getStyle, boxSizingProp, isBoxSizeOuter;

    /**
     * setup vars and functions
     * do it on initial getSize(), rather than on script load
     * For Firefox bug https://bugzilla.mozilla.org/show_bug.cgi?id=548397
     */
    function setup() {
      // setup once
      if ( isSetup ) {
        return;
      }
      isSetup = true;

      var getComputedStyle = window.getComputedStyle;
      getStyle = ( function() {
        var getStyleFn = getComputedStyle ?
          function( elem ) {
            return getComputedStyle( elem, null );
          } :
          function( elem ) {
            return elem.currentStyle;
          };

          return function getStyle( elem ) {
            var style = getStyleFn( elem );
            if ( !style ) {
              logError( 'Style returned ' + style +
                '. Are you running this code in a hidden iframe on Firefox? ' +
                'See http://bit.ly/getsizebug1' );
            }
            return style;
          };
      })();

      // -------------------------- box sizing -------------------------- //

      boxSizingProp = getStyleProperty('boxSizing');

      /**
       * WebKit measures the outer-width on style.width on border-box elems
       * IE & Firefox measures the inner-width
       */
      if ( boxSizingProp ) {
        var div = document.createElement('div');
        div.style.width = '200px';
        div.style.padding = '1px 2px 3px 4px';
        div.style.borderStyle = 'solid';
        div.style.borderWidth = '1px 2px 3px 4px';
        div.style[ boxSizingProp ] = 'border-box';

        var body = document.body || document.documentElement;
        body.appendChild( div );
        var style = getStyle( div );

        isBoxSizeOuter = getStyleSize( style.width ) === 200;
        body.removeChild( div );
      }

    }

    // -------------------------- getSize -------------------------- //

    function getSize( elem ) {
      setup();

      // use querySeletor if elem is string
      if ( typeof elem === 'string' ) {
        elem = document.querySelector( elem );
      }

      // do not proceed on non-objects
      if ( !elem || typeof elem !== 'object' || !elem.nodeType ) {
        return;
      }

      var style = getStyle( elem );

      // if hidden, everything is 0
      if ( style.display === 'none' ) {
        return getZeroSize();
      }

      var size = {};
      size.width = elem.offsetWidth;
      size.height = elem.offsetHeight;

      var isBorderBox = size.isBorderBox = !!( boxSizingProp &&
        style[ boxSizingProp ] && style[ boxSizingProp ] === 'border-box' );

      // get all measurements
      for ( var i=0, len = measurements.length; i < len; i++ ) {
        var measurement = measurements[i];
        var value = style[ measurement ];
        value = mungeNonPixel( elem, value );
        var num = parseFloat( value );
        // any 'auto', 'medium' value will be 0
        size[ measurement ] = !isNaN( num ) ? num : 0;
      }

      var paddingWidth = size.paddingLeft + size.paddingRight;
      var paddingHeight = size.paddingTop + size.paddingBottom;
      var marginWidth = size.marginLeft + size.marginRight;
      var marginHeight = size.marginTop + size.marginBottom;
      var borderWidth = size.borderLeftWidth + size.borderRightWidth;
      var borderHeight = size.borderTopWidth + size.borderBottomWidth;

      var isBorderBoxSizeOuter = isBorderBox && isBoxSizeOuter;

      // overwrite width and height if we can get it from style
      var styleWidth = getStyleSize( style.width );
      if ( styleWidth !== false ) {
        size.width = styleWidth +
          // add padding and border unless it's already including it
          ( isBorderBoxSizeOuter ? 0 : paddingWidth + borderWidth );
      }

      var styleHeight = getStyleSize( style.height );
      if ( styleHeight !== false ) {
        size.height = styleHeight +
          // add padding and border unless it's already including it
          ( isBorderBoxSizeOuter ? 0 : paddingHeight + borderHeight );
      }

      size.innerWidth = size.width - ( paddingWidth + borderWidth );
      size.innerHeight = size.height - ( paddingHeight + borderHeight );

      size.outerWidth = size.width + marginWidth;
      size.outerHeight = size.height + marginHeight;

      return size;
    }

    // IE8 returns percent values, not pixels
    // taken from jQuery's curCSS
    function mungeNonPixel( elem, value ) {
      // IE8 and has percent value
      if ( window.getComputedStyle || value.indexOf('%') === -1 ) {
        return value;
      }
      var style = elem.style;
      // Remember the original values
      var left = style.left;
      var rs = elem.runtimeStyle;
      var rsLeft = rs && rs.left;

      // Put in the new values to get a computed value out
      if ( rsLeft ) {
        rs.left = elem.currentStyle.left;
      }
      style.left = value;
      value = style.pixelLeft;

      // Revert the changed values
      style.left = left;
      if ( rsLeft ) {
        rs.left = rsLeft;
      }

      return value;
    }

    return getSize;

    }

    // transport
    if ( typeof define === 'function' && define.amd ) {
      // AMD for RequireJS
      define( 'get-size/get-size',[ 'get-style-property/get-style-property' ], defineGetSize );
    } else if ( typeof exports === 'object' ) {
      // CommonJS for Component
      module.exports = defineGetSize( require('desandro-get-style-property') );
    } else {
      // browser global
      window.getSize = defineGetSize( window.getStyleProperty );
    }

    })( window );

    /*!
     * docReady v1.0.4
     * Cross browser DOMContentLoaded event emitter
     * MIT license
     */

    /*jshint browser: true, strict: true, undef: true, unused: true*/
    /*global define: false, require: false, module: false */

    ( function( window ) {



    var document = window.document;
    // collection of functions to be triggered on ready
    var queue = [];

    function docReady( fn ) {
      // throw out non-functions
      if ( typeof fn !== 'function' ) {
        return;
      }

      if ( docReady.isReady ) {
        // ready now, hit it
        fn();
      } else {
        // queue function when ready
        queue.push( fn );
      }
    }

    docReady.isReady = false;

    // triggered on various doc ready events
    function onReady( event ) {
      // bail if already triggered or IE8 document is not ready just yet
      var isIE8NotReady = event.type === 'readystatechange' && document.readyState !== 'complete';
      if ( docReady.isReady || isIE8NotReady ) {
        return;
      }

      trigger();
    }

    function trigger() {
      docReady.isReady = true;
      // process queue
      for ( var i=0, len = queue.length; i < len; i++ ) {
        var fn = queue[i];
        fn();
      }
    }

    function defineDocReady( eventie ) {
      // trigger ready if page is ready
      if ( document.readyState === 'complete' ) {
        trigger();
      } else {
        // listen for events
        eventie.bind( document, 'DOMContentLoaded', onReady );
        eventie.bind( document, 'readystatechange', onReady );
        eventie.bind( window, 'load', onReady );
      }

      return docReady;
    }

    // transport
    if ( typeof define === 'function' && define.amd ) {
      // AMD
      define( 'doc-ready/doc-ready',[ 'eventie/eventie' ], defineDocReady );
    } else if ( typeof exports === 'object' ) {
      module.exports = defineDocReady( require('eventie') );
    } else {
      // browser global
      window.docReady = defineDocReady( window.eventie );
    }

    })( window );

    /**
     * matchesSelector v1.0.2
     * matchesSelector( element, '.selector' )
     * MIT license
     */

    /*jshint browser: true, strict: true, undef: true, unused: true */
    /*global define: false, module: false */

    ( function( ElemProto ) {

      

      var matchesMethod = ( function() {
        // check un-prefixed
        if ( ElemProto.matchesSelector ) {
          return 'matchesSelector';
        }
        // check vendor prefixes
        var prefixes = [ 'webkit', 'moz', 'ms', 'o' ];

        for ( var i=0, len = prefixes.length; i < len; i++ ) {
          var prefix = prefixes[i];
          var method = prefix + 'MatchesSelector';
          if ( ElemProto[ method ] ) {
            return method;
          }
        }
      })();

      // ----- match ----- //

      function match( elem, selector ) {
        return elem[ matchesMethod ]( selector );
      }

      // ----- appendToFragment ----- //

      function checkParent( elem ) {
        // not needed if already has parent
        if ( elem.parentNode ) {
          return;
        }
        var fragment = document.createDocumentFragment();
        fragment.appendChild( elem );
      }

      // ----- query ----- //

      // fall back to using QSA
      // thx @jonathantneal https://gist.github.com/3062955
      function query( elem, selector ) {
        // append to fragment if no parent
        checkParent( elem );

        // match elem with all selected elems of parent
        var elems = elem.parentNode.querySelectorAll( selector );
        for ( var i=0, len = elems.length; i < len; i++ ) {
          // return true if match
          if ( elems[i] === elem ) {
            return true;
          }
        }
        // otherwise return false
        return false;
      }

      // ----- matchChild ----- //

      function matchChild( elem, selector ) {
        checkParent( elem );
        return match( elem, selector );
      }

      // ----- matchesSelector ----- //

      var matchesSelector;

      if ( matchesMethod ) {
        // IE9 supports matchesSelector, but doesn't work on orphaned elems
        // check for that
        var div = document.createElement('div');
        var supportsOrphans = match( div, 'div' );
        matchesSelector = supportsOrphans ? match : matchChild;
      } else {
        matchesSelector = query;
      }

      // transport
      if ( typeof define === 'function' && define.amd ) {
        // AMD
        define( 'matches-selector/matches-selector',[],function() {
          return matchesSelector;
        });
      } else if ( typeof exports === 'object' ) {
        module.exports = matchesSelector;
      }
      else {
        // browser global
        window.matchesSelector = matchesSelector;
      }

    })( Element.prototype );

    /**
     * utils
     */

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/utils',[
          'doc-ready/doc-ready',
          'matches-selector/matches-selector'
        ], function( docReady, matchesSelector ) {
          return factory( window, docReady, matchesSelector );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('doc-ready'),
          require('desandro-matches-selector')
        );
      } else {
        // browser global
        window.utils = factory(
          window,
          window.docReady,
          window.matchesSelector
        );
      }

    }( window, function factory( window, docReady, matchesSelector ) {



    var U = {};

    // ----- extend ----- //

    // extends objects
    U.extend = function( a, b ) {
      for ( var prop in b ) {
        a[ prop ] = b[ prop ];
      }
      return a;
    };

    // ----- modulo ----- //

    U.modulo = function( num, div ) {
      return ( ( num % div ) + div ) % div;
    };

    // ----- isArray ----- //
      
    var objToString = Object.prototype.toString;
    U.isArray = function( obj ) {
      return objToString.call( obj ) == '[object Array]';
    };

    // ----- makeArray ----- //

    // turn element or nodeList into an array
    U.makeArray = function( obj ) {
      var ary = [];
      if ( U.isArray( obj ) ) {
        // use object if already an array
        ary = obj;
      } else if ( obj && typeof obj.length == 'number' ) {
        // convert nodeList to array
        for ( var i=0, len = obj.length; i < len; i++ ) {
          ary.push( obj[i] );
        }
      } else {
        // array of single index
        ary.push( obj );
      }
      return ary;
    };

    // ----- indexOf ----- //

    // index of helper cause IE8
    U.indexOf = Array.prototype.indexOf ? function( ary, obj ) {
        return ary.indexOf( obj );
      } : function( ary, obj ) {
        for ( var i=0, len = ary.length; i < len; i++ ) {
          if ( ary[i] === obj ) {
            return i;
          }
        }
        return -1;
      };

    // ----- removeFrom ----- //

    U.removeFrom = function( obj, ary ) {
      var index = U.indexOf( ary, obj );
      if ( index != -1 ) {
        ary.splice( index, 1 );
      }
    };

    // ----- isElement ----- //

    // http://stackoverflow.com/a/384380/182183
    U.isElement = ( typeof HTMLElement == 'function' || typeof HTMLElement == 'object' ) ?
      function isElementDOM2( obj ) {
        return obj instanceof HTMLElement;
      } :
      function isElementQuirky( obj ) {
        return obj && typeof obj == 'object' &&
          obj.nodeType == 1 && typeof obj.nodeName == 'string';
      };

    // ----- setText ----- //

    U.setText = ( function() {
      var setTextProperty;
      function setText( elem, text ) {
        // only check setTextProperty once
        setTextProperty = setTextProperty || ( document.documentElement.textContent !== undefined ? 'textContent' : 'innerText' );
        elem[ setTextProperty ] = text;
      }
      return setText;
    })();

    // ----- getParent ----- //

    U.getParent = function( elem, selector ) {
      while ( elem != document.body ) {
        elem = elem.parentNode;
        if ( matchesSelector( elem, selector ) ) {
          return elem;
        }
      }
    };

    // ----- getQueryElement ----- //

    // use element as selector string
    U.getQueryElement = function( elem ) {
      if ( typeof elem == 'string' ) {
        return document.querySelector( elem );
      }
      return elem;
    };

    // ----- filterFindElements ----- //

    U.filterFindElements = function( elems, selector ) {
      // make array of elems
      elems = U.makeArray( elems );
      var ffElems = [];

      for ( var i=0, len = elems.length; i < len; i++ ) {
        var elem = elems[i];
        // check that elem is an actual element
        if ( !U.isElement( elem ) ) {
          continue;
        }
        // filter & find items if we have a selector
        if ( selector ) {
          // filter siblings
          if ( matchesSelector( elem, selector ) ) {
            ffElems.push( elem );
          }
          // find children
          var childElems = elem.querySelectorAll( selector );
          // concat childElems to filterFound array
          for ( var j=0, jLen = childElems.length; j < jLen; j++ ) {
            ffElems.push( childElems[j] );
          }
        } else {
          ffElems.push( elem );
        }
      }

      return ffElems;
    };

    // ----- debounceMethod ----- //

    U.debounceMethod = function( _class, methodName, threshold ) {
      // original method
      var method = _class.prototype[ methodName ];
      var timeoutName = methodName + 'Timeout';

      _class.prototype[ methodName ] = function() {
        var timeout = this[ timeoutName ];
        if ( timeout ) {
          clearTimeout( timeout );
        }
        var args = arguments;

        var _this = this;
        this[ timeoutName ] = setTimeout( function() {
          method.apply( _this, args );
          delete _this[ timeoutName ];
        }, threshold || 100 );
      };
    };

    // ----- htmlInit ----- //

    var jQuery = window.jQuery;

    // http://jamesroberts.name/blog/2010/02/22/string-functions-for-javascript-trim-to-camel-case-to-dashed-and-to-underscore/
    function toDashed( str ) {
      return str.replace( /(.)([A-Z])/g, function( match, $1, $2 ) {
        return $1 + '-' + $2;
      }).toLowerCase();
    }


    /**
     * allow user to initialize classes via .js-namespace class
     * htmlInit( Widget, 'widgetName' )
     * options are parsed from data-namespace-option attribute
     */
    U.htmlInit = function( WidgetClass, namespace ) {
      docReady( function() {
        var dashedNamespace = toDashed( namespace );
        var elems = document.querySelectorAll( '.js-' + dashedNamespace );
        var dataAttr = 'data-' + dashedNamespace + '-options';

        for ( var i=0, len = elems.length; i < len; i++ ) {
          var elem = elems[i];
          var attr = elem.getAttribute( dataAttr );
          var options;
          try {
            options = attr && JSON.parse( attr );
          } catch ( error ) {
            // log error, do not initialize
            if ( console ) {
              console.error( 'Error parsing ' + dataAttr + ' on ' +
                elem.nodeName.toLowerCase() + ( elem.id ? '#' + elem.id : '' ) + ': ' +
                error );
            }
            continue;
          }
          // initialize
          var instance = new WidgetClass( elem, options );
          // make available via $().data('layoutname')
          if ( jQuery ) {
            jQuery.data( elem, namespace, instance );
          }
        }
      });
    };

    // -----  ----- //

    return U;

    }));

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/cell',[
          'get-size/get-size'
        ], function( getSize ) {
          return factory( window, getSize );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('get-size')
        );
      } else {
        // browser global
        window.Flickity = window.Flickity || {};
        window.Flickity.Cell = factory(
          window,
          window.getSize
        );
      }

    }( window, function factory( window, getSize ) {



    function Cell( elem, parent ) {
      this.element = elem;
      this.parent = parent;

      this.create();
    }

    Cell.prototype.create = function() {
      this.element.style.position = 'absolute';
      this.x = 0;
      this.shift = 0;
    };

    Cell.prototype.destroy = function() {
      // reset style
      this.element.style.position = '';
      var side = this.parent.originSide;
      this.element.style[ side ] = '';
    };

    Cell.prototype.getSize = function() {
      this.size = getSize( this.element );
    };

    Cell.prototype.setPosition = function( x ) {
      this.x = x;
      this.setDefaultTarget();
      this.renderPosition( x );
    };

    Cell.prototype.setDefaultTarget = function() {
      var marginProperty = this.parent.originSide == 'left' ? 'marginLeft' : 'marginRight';
      this.target = this.x + this.size[ marginProperty ] +
        this.size.width * this.parent.cellAlign;
    };

    Cell.prototype.renderPosition = function( x ) {
      // render position of cell with in slider
      var side = this.parent.originSide;
      this.element.style[ side ] = this.parent.getPositionValue( x );
    };

    /**
     * @param {Integer} factor - 0, 1, or -1
    **/
    Cell.prototype.wrapShift = function( shift ) {
      this.shift = shift;
      this.renderPosition( this.x + this.parent.slideableWidth * shift );
    };

    Cell.prototype.remove = function() {
      this.element.parentNode.removeChild( this.element );
    };

    return Cell;

    }));

    // -------------------------- prev/next button -------------------------- //

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/prev-next-button',[
          './utils'
        ], function( utils ) {
          return factory( window, utils );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('./utils')
        );
      } else {
        // browser global
        window.Flickity = window.Flickity || {};
        window.Flickity.PrevNextButton = factory(
          window,
          window.utils
        );
      }

    }( window, function factory( window, utils ) {



    var svgURI = 'http://www.w3.org/2000/svg';

    // -------------------------- inline SVG support -------------------------- //

    // only check on demand, not on script load
    var supportsInlineSVG = ( function() {
      var supports;
      function checkSupport() {
        if ( supports !== undefined ) {
          return supports;
        }
        var div = document.createElement('div');
        div.innerHTML = '<svg/>';
        supports = ( div.firstChild && div.firstChild.namespaceURI ) == svgURI;
        return supports;
      }
      return checkSupport;
    })();

    function PrevNextButton( direction, parent ) {
      this.direction = direction;
      this.parent = parent;
      this._create();
    }

    PrevNextButton.prototype._create = function() {
      // properties
      this.isEnabled = true;
      this.isPrevious = this.direction == -1;
      var leftDirection = this.parent.options.rightToLeft ? 1 : -1;
      this.isLeft = this.direction == leftDirection;

      this.element = document.createElement('button');
      this.element.className = 'flickity-prev-next-button';
      this.element.className += this.isPrevious ? ' previous' : ' next';
      // create arrow
      if ( supportsInlineSVG() ) {
        var svg = this.createSVG();
        this.element.appendChild( svg );
      } else {
        // SVG not supported, set button text
        this.setArrowText();
        this.element.className += ' no-svg';
      }

      // update on select
      var _this = this;
      this.onselect = function() {
        _this.update();
      };
      this.parent.on( 'select', this.onselect );

      // listen to click event
      this.element.onclick = function() {
        _this.onclick();
      };

    };

    PrevNextButton.prototype.activate = function() {
      // add to DOM
      this.parent.element.appendChild( this.element );
    };

    PrevNextButton.prototype.deactivate = function() {
      // remove from DOM
      this.parent.element.removeChild( this.element );
    };

    PrevNextButton.prototype.createSVG = function() {
      var svg = document.createElementNS( svgURI, 'svg');
      svg.setAttribute( 'viewBox', '0 0 100 100' );
      var path = document.createElementNS( svgURI, 'path');
      path.setAttribute( 'd', 'M 50,0 L 60,10 L 20,50 L 60,90 L 50,100 L 0,50 Z' );
      path.setAttribute( 'class', 'arrow' );
      // adjust arrow
      var arrowTransform = this.isLeft ? 'translate(15,0)' :
        'translate(85,100) rotate(180)';
      path.setAttribute( 'transform', arrowTransform );
      svg.appendChild( path );
      return svg;
    };

    PrevNextButton.prototype.setArrowText = function() {
      var parentOptions = this.parent.options;
      var arrowText = this.isLeft ? parentOptions.leftArrowText : parentOptions.rightArrowText;
      utils.setText( this.element, arrowText );
    };

    PrevNextButton.prototype.onclick = function() {
      if ( !this.isEnabled ) {
        return;
      }
      this.parent.uiChange();
      var method = this.isPrevious ? 'previous' : 'next';
      this.parent[ method ]();
    };

    PrevNextButton.prototype.enable = function() {
      if ( this.isEnabled ) {
        return;
      }
      this.element.disabled = false;
      this.isEnabled = true;
    };

    PrevNextButton.prototype.disable = function() {
      if ( !this.isEnabled ) {
        return;
      }
      this.element.disabled = true;
      this.isEnabled = false;
    };

    PrevNextButton.prototype.update = function() {
      if ( this.parent.options.wrapAround ) {
        this.enable();
        return;
      }
      // index of first or last cell, if previous or next
      var boundIndex = this.isPrevious ? 0 : this.parent.cells.length - 1;
      var method = this.parent.selectedIndex == boundIndex ? 'disable' : 'enable';
      this[ method ]();
    };

    return PrevNextButton;

    }));

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/page-dots',[
          'eventie/eventie',
          './utils'
        ], function( eventie, utils ) {
          return factory( window, eventie, utils );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('eventie'),
          require('./utils')
        );
      } else {
        // browser global
        window.Flickity = window.Flickity || {};
        window.Flickity.PageDots = factory(
          window,
          window.eventie,
          window.utils
        );
      }

    }( window, function factory( window, eventie, U ) {

    // -------------------------- PageDots -------------------------- //



    function PageDots( parent ) {
      this.parent = parent;
      this._create();
    }

    PageDots.prototype._create = function() {
      // create holder element
      this.holder = document.createElement('ol');
      this.holder.className = 'flickity-page-dots';
      // create dots, array of elements
      this.dots = [];
      // update on select
      var _this = this;
      this.onselect = function() {
        _this.updateSelected();
      };
      this.parent.on( 'select', this.onselect );

      eventie.bind( this.holder, 'click', this );
    };

    PageDots.prototype.activate = function() {
      this.setDots();
      this.updateSelected();
      // add to DOM
      this.parent.element.appendChild( this.holder );
    };

    PageDots.prototype.deactivate = function() {
      // remove from DOM
      this.parent.element.removeChild( this.holder );
    };

    PageDots.prototype.setDots = function() {
      // get difference between number of cells and number of dots
      var delta = this.parent.cells.length - this.dots.length;
      if ( delta > 0 ) {
        this.addDots( delta );
      } else if ( delta < 0 ) {
        this.removeDots( -delta );
      }
    };

    PageDots.prototype.addDots = function( count ) {
      var fragment = document.createDocumentFragment();
      var newDots = [];
      while ( count ) {
        var dot = document.createElement('li');
        dot.className = 'dot';
        fragment.appendChild( dot );
        newDots.push( dot );
        count--;
      }
      this.holder.appendChild( fragment );
      this.dots = this.dots.concat( newDots );
    };

    PageDots.prototype.removeDots = function( count ) {
      // remove from this.dots collection
      var removeDots = this.dots.splice( this.dots.length - count, count );
      // remove from DOM
      for ( var i=0, len = removeDots.length; i < len; i++ ) {
        var dot = removeDots[i];
        this.holder.removeChild( dot );
      }
    };

    PageDots.prototype.updateSelected = function() {
      // remove selected class on previous
      if ( this.selectedDot ) {
        this.selectedDot.className = 'dot';
      }

      this.selectedDot = this.dots[ this.parent.selectedIndex ];
      this.selectedDot.className = 'dot is-selected';
    };

    // trigger handler methods for events
    PageDots.prototype.handleEvent = function( event ) {
      var method = 'on' + event.type;
      if ( this[ method ] ) {
        this[ method ]( event );
      }
    };

    PageDots.prototype.onclick = function( event ) {
      var target = event.target;
      // only care about dot clicks
      if ( target.nodeName != 'LI' ) {
        return;
      }

      this.parent.uiChange();
      var index = U.indexOf( this.dots, target );
      this.parent.select( index );
    };

    return PageDots;

    }));

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/player',[],function() {
          return factory();
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory();
      } else {
        // browser global
        window.Flickity = window.Flickity || {};
        window.Flickity.Player = factory();
      }

    }( window, function factory() {



    function Player( parent ) {
      this.isPlaying = false;
      this.parent = parent;
    }

    // start play
    Player.prototype.play = function() {
      this.isPlaying = true;
      // playing kills pauses
      delete this.isPaused;
      // start ticking
      this.tick();
    };

    Player.prototype.tick = function() {
      // do not tick if paused or not playing
      if ( !this.isPlaying || this.isPaused ) {
        return;
      }
      var time = this.parent.options.autoPlay;
      // default to 3 seconds
      time = typeof time == 'number' ? time : 3000;
      var _this = this;
      this.timeout = setTimeout( function() {
        _this.parent.next( true );
        _this.tick();
      }, time );
    };

    Player.prototype.stop = function() {
      this.isPlaying = false;
      // stopping kills pauses
      delete this.isPaused;
      this.clear();
    };

    Player.prototype.clear = function() {
      clearTimeout( this.timeout );
    };

    Player.prototype.pause = function() {
      if ( this.isPlaying ) {
        this.isPaused = true;
        this.clear();
      }
    };

    Player.prototype.unpause = function() {
      // re-start play if in unpaused state
      if ( this.isPaused ) {
        this.play();
      }
    };

    return Player;

    }));

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/unipointer',[
          'eventie/eventie'
        ], function( eventie ) {
          return factory( window, eventie );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('eventie')
        );
      } else {
        // browser global
        window.Unipointer = factory(
          window,
          window.eventie
        );
      }

    }( window, function factory( window, eventie ) {



    // -----  ----- //

    function noop() {}

    // -------------------------- Unipointer -------------------------- //

    function Unipointer() {}

    // trigger handler methods for events
    Unipointer.prototype.handleEvent = function( event ) {
      var method = 'on' + event.type;
      if ( this[ method ] ) {
        this[ method ]( event );
      }
    };

    // returns the touch that we're keeping track of
    Unipointer.prototype.getTouch = function( touches ) {
      for ( var i=0, len = touches.length; i < len; i++ ) {
        var touch = touches[i];
        if ( touch.identifier == this.pointerIdentifier ) {
          return touch;
        }
      }
    };

    // ----- bind start ----- //

    // works as unbinder, as you can .bindHandles( false ) to unbind

    /**
     * @param {Boolean} isBind - will unbind if falsey
     */
    Unipointer.prototype.bindHandles = function( isBind ) {
      var binder;
      if ( window.navigator.pointerEnabled ) {
        binder = this.bindPointer;
      } else if ( window.navigator.msPointerEnabled ) {
        binder = this.bindMSPointer;
      } else {
        binder = this.bindMouseTouch;
      }
      // munge isBind, default to true
      isBind = isBind === undefined ? true : !!isBind;
      for ( var i=0, len = this.handles.length; i < len; i++ ) {
        var handle = this.handles[i];
        binder.call( this, handle, isBind );
      }
    };

    Unipointer.prototype.bindPointer = function( handle, isBind ) {
      // W3C Pointer Events, IE11. See https://coderwall.com/p/mfreca
      var bindMethod = isBind ? 'bind' : 'unbind';
      eventie[ bindMethod ]( handle, 'pointerdown', this );
      // disable scrolling on the element
      handle.style.touchAction = isBind ? 'none' : '';
    };

    Unipointer.prototype.bindMSPointer = function( handle, isBind ) {
      // IE10 Pointer Events
      var bindMethod = isBind ? 'bind' : 'unbind';
      eventie[ bindMethod ]( handle, 'MSPointerDown', this );
      // disable scrolling on the element
      handle.style.msTouchAction = isBind ? 'none' : '';
    };

    Unipointer.prototype.bindMouseTouch = function( handle, isBind ) {
      // listen for both, for devices like Chrome Pixel
      //   which has touch and mouse events
      var bindMethod = isBind ? 'bind' : 'unbind';
      eventie[ bindMethod ]( handle, 'mousedown', this );
      eventie[ bindMethod ]( handle, 'touchstart', this );
      // TODO re-enable img.ondragstart when unbinding
      if ( isBind ) {
        disableImgOndragstart( handle );
      }
    };

    // remove default dragging interaction on all images in IE8
    // IE8 does its own drag thing on images, which messes stuff up

    function noDragStart() {
      return false;
    }

    // TODO replace this with a IE8 test
    var isIE8 = 'attachEvent' in document.documentElement;

    // IE8 only
    var disableImgOndragstart = !isIE8 ? noop : function( handle ) {

      if ( handle.nodeName == 'IMG' ) {
        handle.ondragstart = noDragStart;
      }

      var images = handle.querySelectorAll('img');
      for ( var i=0, len = images.length; i < len; i++ ) {
        var img = images[i];
        img.ondragstart = noDragStart;
      }
    };

    // ----- start event ----- //

    Unipointer.prototype.onmousedown = function( event ) {
      // dismiss clicks from right or middle buttons
      var button = event.button;
      if ( button && ( button !== 0 && button !== 1 ) ) {
        return;
      }
      this._pointerDown( event, event );
    };

    Unipointer.prototype.ontouchstart = function( event ) {
      this._pointerDown( event, event.changedTouches[0] );
    };

    Unipointer.prototype.onMSPointerDown =
    Unipointer.prototype.onpointerdown = function( event ) {
      this._pointerDown( event, event );
    };

    // hash of events to be bound after start event
    var postStartEvents = {
      mousedown: [ 'mousemove', 'mouseup' ],
      touchstart: [ 'touchmove', 'touchend', 'touchcancel' ],
      pointerdown: [ 'pointermove', 'pointerup', 'pointercancel' ],
      MSPointerDown: [ 'MSPointerMove', 'MSPointerUp', 'MSPointerCancel' ]
    };

    /**
     * pointer start
     * @param {Event} event
     * @param {Event or Touch} pointer
     */
    Unipointer.prototype._pointerDown = function( event, pointer ) {
      // dismiss other pointers
      if ( this.isPointerDown ) {
        return;
      }

      this.isPointerDown = true;

      // save pointer identifier to match up touch events
      this.pointerIdentifier = pointer.pointerId !== undefined ?
        // pointerId for pointer events, touch.indentifier for touch events
        pointer.pointerId : pointer.identifier;

      // bind move and end events
      this._bindPostStartEvents({
        // get proper events to match start event
        events: postStartEvents[ event.type ],
        // IE8 needs to be bound to document
        node: event.preventDefault ? window : document
      });

      this.pointerDown( event, pointer );
      this.emitEvent( 'pointerDown', [ this, event, pointer ] );
    };

    Unipointer.prototype.pointerDown = noop;

    // ----- bind/unbind ----- //

    Unipointer.prototype._bindPostStartEvents = function( args ) {
      for ( var i=0, len = args.events.length; i < len; i++ ) {
        var event = args.events[i];
        eventie.bind( args.node, event, this );
      }
      // save these arguments
      this._boundPointerEvents = args;
    };

    Unipointer.prototype._unbindPostStartEvents = function() {
      var args = this._boundPointerEvents;
      // IE8 can trigger dragEnd twice, check for _boundEvents
      if ( !args || !args.events ) {
        return;
      }

      for ( var i=0, len = args.events.length; i < len; i++ ) {
        var event = args.events[i];
        eventie.unbind( args.node, event, this );
      }
      delete this._boundPointerEvents;
    };

    // ----- move event ----- //

    Unipointer.prototype.onmousemove = function( event ) {
      this._pointerMove( event, event );
    };

    Unipointer.prototype.onMSPointerMove =
    Unipointer.prototype.onpointermove = function( event ) {
      if ( event.pointerId == this.pointerIdentifier ) {
        this._pointerMove( event, event );
      }
    };

    Unipointer.prototype.ontouchmove = function( event ) {
      var touch = this.getTouch( event.changedTouches );
      if ( touch ) {
        this._pointerMove( event, touch );
      }
    };

    /**
     * drag move
     * @param {Event} event
     * @param {Event or Touch} pointer
     */
    Unipointer.prototype._pointerMove = function( event, pointer ) {
      this.pointerMove( event, pointer );
      this.emitEvent( 'pointerMove', [ this, event, pointer ] );
    };

    Unipointer.prototype.pointerMove = noop;

    // ----- end event ----- //

    Unipointer.prototype.onmouseup = function( event ) {
      this._pointerUp( event, event );
    };

    Unipointer.prototype.onMSPointerUp =
    Unipointer.prototype.onpointerup = function( event ) {
      if ( event.pointerId == this.pointerIdentifier ) {
        this._pointerUp( event, event );
      }
    };

    Unipointer.prototype.ontouchend = function( event ) {
      var touch = this.getTouch( event.changedTouches );
      if ( touch ) {
        this._pointerUp( event, touch );
      }
    };

    /**
     * drag end
     * @param {Event} event
     * @param {Event or Touch} pointer
     */
    Unipointer.prototype._pointerUp = function( event, pointer ) {
      this.isPointerDown = false;

      delete this.pointerIdentifier;

      // remove events
      this._unbindPostStartEvents();

      this.pointerUp( event, pointer );
      this.emitEvent( 'pointerUp', [ this, event, pointer ] );
    };

    Unipointer.prototype.pointerUp = noop;

    // ----- cancel event ----- //

    // coerce to end event

    Unipointer.prototype.onMSPointerCancel =
    Unipointer.prototype.onpointercancel = function( event ) {
      if ( event.pointerId == this.pointerIdentifier ) {
        this._pointerUp( event, event );
      }
    };

    Unipointer.prototype.ontouchcancel = function( event ) {
      var touch = this.getTouch( event.changedTouches );
      this._pointerUp( event, touch );
    };

    // -----  ----- //

    Unipointer.getPointerPoint = function( pointer ) {
      return {
        x: pointer.pageX !== undefined ? pointer.pageX : pointer.clientX,
        y: pointer.pageY !== undefined ? pointer.pageY : pointer.clientY
      };
    };

    // fix for IE8
    Unipointer.setPointerPoint = function( point, pointer ) {
      point.x = pointer.pageX !== undefined ? pointer.pageX : pointer.clientX;
      point.y = pointer.pageY !== undefined ? pointer.pageY : pointer.clientY;
    };

    // -----  ----- //

    return Unipointer;

    }));

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/drag',[
          './unipointer',
          'classie/classie',
          'eventie/eventie',
          './utils'
        ], function( Unipointer, eventie, utils ) {
          return factory( window, Unipointer, eventie, utils );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('./unipointer'),
          require('desandro-classie'),
          require('eventie'),
          require('./utils')
        );
      } else {
        // browser global
        window.Flickity = window.Flickity || {};
        window.Flickity.dragPrototype = factory(
          window,
          window.Unipointer,
          window.classie,
          window.eventie,
          window.utils
        );
      }

    }( window, function factory( window, Unipointer, classie, eventie, U ) {



    // handle IE8 prevent default
    function preventDefaultEvent( event ) {
      if ( event.preventDefault ) {
        event.preventDefault();
      } else {
        event.returnValue = false;
      }
    }

    // -------------------------- drag prototype -------------------------- //

    var proto = {};
    U.extend( proto, Unipointer.prototype );

    // --------------------------  -------------------------- //

    proto.bindDrag = function() {
      if ( !this.options.draggable ) {
        return;
      }
      this.handles = [ this.viewport ];
      this.bindHandles();
      // bind click handler
      eventie.bind( this.viewport, 'click', this );
    };

    proto.unbindDrag = function() {
      if ( !this.options.draggable ) {
        return;
      }
      this.bindHandles( false );
      // unbind click handler
      eventie.unbind( this.viewport, 'click', this );
    };

    // -------------------------- pointer events -------------------------- //

    var allowTouchstartNodes = {
      INPUT: true,
      A: true,
      BUTTON: true
    };

    proto.pointerDown = function( event, pointer ) {
      var targetNodeName = event.target.nodeName;
      // HACK iOS, allow clicks on buttons, inputs, and links
      var isTouchstart = event.type == 'touchstart';
      var isTouchstartNode = allowTouchstartNodes[ targetNodeName ];
      if ( !isTouchstart || ( isTouchstart && !isTouchstartNode ) ) {
        if (!$(event.path).hasClass('sidebar-menu-btn') && !$(event.path).hasClass('sidebar-close-btn')) {
            preventDefaultEvent( event );
        }
      }
      // kludge to blur focused inputs in dragger
      var focused = document.activeElement;
      if ( focused && focused.blur && focused != this.element ) {
        focused.blur();
      }
      // focus element, if its not an input
      if ( this.options.accessibility && targetNodeName != 'INPUT' ) {
        this.element.focus();
      }
      // stop if it was moving
      this.velocity = 0;
      // track to see when dragging starts
      this.pointerDownPoint = Unipointer.getPointerPoint( pointer );
      // stop auto play
      this.player.stop();
      classie.add( this.viewport, 'is-pointer-down' );
    };

    proto.pointerMove = function( event, pointer ) {
      var movePoint = Unipointer.getPointerPoint( pointer );
      var dragMove = movePoint.x - this.pointerDownPoint.x;
      // start drag
      if ( !this.isDragging && Math.abs( dragMove ) > 3 ) {
        this.dragStart( event, pointer );
      }

      this.dragMove( movePoint, event, pointer );
    };

    proto.pointerUp = function( event, pointer ) {
      if ( this.isDragging ) {
        this.dragEnd( event, pointer );
      } else {
        // pointer didn't move enough for drag to start
        this.staticClick( event, pointer );
      }
      classie.remove( this.viewport, 'is-pointer-down' );
    };

    // -------------------------- dragging -------------------------- //

    proto.dragStart = function( event, pointer ) {
      this.isDragging = true;
      this.dragStartPoint = Unipointer.getPointerPoint( pointer );
      this.dragStartPosition = this.x;
      this.startAnimation();
      // prevent clicks
      this.isPreventingClicks = true;
      this.dispatchEvent( 'dragStart', event, [ pointer ] );
    };

    proto.dragMove = function( movePoint, event, pointer ) {
      // do not drag if not dragging yet
      if ( !this.isDragging ) {
        return;
      }

      this.previousDragX = this.x;

      var movedX = movePoint.x - this.dragStartPoint.x;
      // reverse if right-to-left
      var direction = this.options.rightToLeft ? -1 : 1;
      this.x = this.dragStartPosition + movedX * direction;

      if ( !this.options.wrapAround && this.cells.length ) {
        // slow drag
        var originBound = Math.max( -this.cells[0].target, this.dragStartPosition);
        this.x = this.x > originBound ? ( this.x - originBound ) * 0.5 + originBound : this.x;
        var endBound = Math.min( -this.getLastCell().target, this.dragStartPosition );
        this.x = this.x < endBound ? ( this.x - endBound ) * 0.5 + endBound : this.x;
      }

      this.previousDragMoveTime = this.dragMoveTime;
      this.dragMoveTime = new Date();
      this.dispatchEvent( 'dragMove', event, [ pointer ] );
    };

    proto.dragEnd = function( event, pointer ) {
      this.dragEndFlick();
      if ( this.options.freeScroll ) {
        this.isFreeScrolling = true;
      }
      // set selectedIndex based on where flick will end up
      var index = this.dragEndRestingSelect();

      if ( this.options.freeScroll && !this.options.wrapAround ) {
        // if free-scroll & not wrap around
        // do not free-scroll if going outside of bounding cells
        // so bounding cells can attract slider, and keep it in bounds
        var restingX = this.getRestingPosition();
        this.isFreeScrolling = -restingX > this.cells[0].target &&
          -restingX < this.getLastCell().target;
      } else if ( !this.options.freeScroll && index == this.selectedIndex ) {
        // boost selection if selected index has not changed
        index += this.dragEndBoostSelect();
      }
      // apply selection
      // TODO refactor this, selecting here feels weird
      this.select( index );
      // set flags
      this.isDragging = false;
      // re-enable clicking async
      var _this = this;
      setTimeout( function() {
        delete _this.isPreventingClicks;
      });

      this.dispatchEvent( 'dragEnd', event, [ pointer ] );
    };

    // apply velocity after dragging
    proto.dragEndFlick = function() {
      if ( !isFinite( this.previousDragX ) ) {
        return;
      }
      // set slider velocity
      var timeDelta = this.dragMoveTime - this.previousDragMoveTime;
      // 60 frames per second, ideally
      // TODO, velocity should be in pixels per millisecond
      // currently in pixels per frame
      timeDelta /= 1000 / 60;
      var xDelta = this.x - this.previousDragX;
      this.velocity = xDelta / timeDelta;
      // reset
      delete this.previousDragX;
    };

    proto.dragEndRestingSelect = function() {
      var restingX = this.getRestingPosition();
      // how far away from selected cell
      var distance = Math.abs( this.getCellDistance( -restingX, this.selectedIndex ) );
      // get closet resting going up and going down
      var positiveResting = this._getClosestResting( restingX, distance, 1 );
      var negativeResting = this._getClosestResting( restingX, distance, -1 );
      // use closer resting for wrap-around
      var index = positiveResting.distance < negativeResting.distance ?
        positiveResting.index : negativeResting.index;
      return index;
    };

    /**
     * given resting X and distance to selected cell
     * get the distance and index of the closest cell
     * @param {Number} restingX - estimated post-flick resting position
     * @param {Number} distance - distance to selected cell
     * @param {Integer} increment - +1 or -1, going up or down
     * @returns {Object} - { distance: {Number}, index: {Integer} }
     */
    proto._getClosestResting = function( restingX, distance, increment ) {
      var index = this.selectedIndex;
      var minDistance = Infinity;
      var condition = this.options.contain && !this.options.wrapAround ?
        // if fit-content, keep going if distance is equal to minDistance
        function( d, md ) { return d <= md; } : function( d, md ) { return d < md; };
      while ( condition( distance, minDistance ) ) {
        // measure distance to next cell
        index += increment;
        minDistance = distance;
        distance = this.getCellDistance( -restingX, index );
        if ( distance === null ) {
          break;
        }
        distance = Math.abs( distance );
      }
      return {
        distance: minDistance,
        // selected was previous index
        index: index - increment
      };
    };

    /**
     * measure distance between x and a cell target
     * @param {Number} x
     * @param {Integer} index - cell index
     */
    proto.getCellDistance = function( x, index ) {
      var len = this.cells.length;
      var cellIndex = this.options.wrapAround ? U.modulo( index, len ) : index;
      var cell = this.cells[ cellIndex ];
      if ( !cell ) {
        return null;
      }
      // add distance for wrap-around cells
      var wrap = this.options.wrapAround ? this.slideableWidth * Math.floor( index / len ) : 0;
      return x - ( cell.target + wrap );
    };

    proto.dragEndBoostSelect = function() {
      var distance = this.getCellDistance( -this.x, this.selectedIndex );
      if ( distance > 0 && this.velocity < -1 ) {
        // if moving towards the right, and positive velocity, and the next attractor
        return 1;
      } else if ( distance < 0 && this.velocity > 1 ) {
        // if moving towards the left, and negative velocity, and previous attractor
        return -1;
      }
      return 0;
    };

    // ----- onclick ----- //

    // handle all clicks and prevent clicks when dragging
    proto.onclick = function( event ) {
      if ( this.isPreventingClicks ) {
        preventDefaultEvent( event );
      }
    };

    // ----- staticClick ----- //

    // triggered after pointer down & up with no/tiny movement
    proto.staticClick = function( event, pointer ) {
      // allow click in text input
      // Focus input fields and textareas on staticClick
      if (
        (event.target.nodeName === 'INPUT' && (
          event.target.type === 'text' ||
          event.target.type === 'tel' ||
          event.target.type === 'email'
        )) ||
        event.target.nodeName === 'TEXTAREA'
      ) {
        event.target.focus();
      }
      this.dispatchEvent( 'staticClick', event, [ pointer ] );
    };

    // -----  ----- //

    return proto;

    }));

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/animate',[
          'get-style-property/get-style-property',
          './utils'
        ], function( getStyleProperty, utils ) {
          return factory( window, getStyleProperty, utils );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('desandro-get-style-property'),
          require('./utils')
        );
      } else {
        // browser global
        window.Flickity = window.Flickity || {};
        window.Flickity.animatePrototype = factory(
          window,
          window.getStyleProperty,
          window.utils
        );
      }

    }( window, function factory( window, getStyleProperty, U ) {



    // -------------------------- requestAnimationFrame -------------------------- //

    // https://gist.github.com/1866474

    var lastTime = 0;
    var prefixes = 'webkit moz ms o'.split(' ');
    // get unprefixed rAF and cAF, if present
    var requestAnimationFrame = window.requestAnimationFrame;
    var cancelAnimationFrame = window.cancelAnimationFrame;
    // loop through vendor prefixes and get prefixed rAF and cAF
    var prefix;
    for( var i = 0; i < prefixes.length; i++ ) {
      if ( requestAnimationFrame && cancelAnimationFrame ) {
        break;
      }
      prefix = prefixes[i];
      requestAnimationFrame = requestAnimationFrame || window[ prefix + 'RequestAnimationFrame' ];
      cancelAnimationFrame  = cancelAnimationFrame  || window[ prefix + 'CancelAnimationFrame' ] ||
                                window[ prefix + 'CancelRequestAnimationFrame' ];
    }

    // fallback to setTimeout and clearTimeout if either request/cancel is not supported
    if ( !requestAnimationFrame || !cancelAnimationFrame )  {
      requestAnimationFrame = function( callback ) {
        var currTime = new Date().getTime();
        var timeToCall = Math.max( 0, 16 - ( currTime - lastTime ) );
        var id = window.setTimeout( function() {
          callback( currTime + timeToCall );
        }, timeToCall );
        lastTime = currTime + timeToCall;
        return id;
      };

      cancelAnimationFrame = function( id ) {
        window.clearTimeout( id );
      };
    }

    // -------------------------- animate -------------------------- //

    var proto = {};

    proto.startAnimation = function() {
      if ( this.isAnimating ) {
        return;
      }

      this.isAnimating = true;
      this.restingFrames = 0;
      this.animate();
    };

    proto.animate = function() {
      this.applySelectedAttraction();

      var previousX = this.x;

      this.updatePhysics();
      this.positionSlider();
      this.settle( previousX );
      // animate next frame
      if ( this.isAnimating ) {
        var _this = this;
        requestAnimationFrame( function animateFrame() {
          _this.animate();
        });
      }

      /** /
      // log animation frame rate
      var now = new Date();
      if ( this.then ) {
        console.log( ~~( 1000 / (now-this.then)) + 'fps' )
      }
      this.then = now;
      /**/
    };


    var transformProperty = getStyleProperty('transform');
    var is3d = !!getStyleProperty('perspective');

    proto.positionSlider = function() {
      var x = this.x;
      // wrap position around
      if ( this.options.wrapAround ) {
        x = U.modulo( x, this.slideableWidth );
        x = x - this.slideableWidth;
        this.shiftWrapCells( x );
      }

      x = x + this.cursorPosition;

      // reverse if right-to-left and using transform
      x = this.options.rightToLeft && transformProperty ? -x : x;

      var value = this.getPositionValue( x );

      if ( transformProperty ) {
        // use 3D tranforms for hardware acceleration on iOS
        // but use 2D when settled, for better font-rendering
        this.slider.style[ transformProperty ] = is3d && this.isAnimating ?
          'translate3d(' + value + ',0,0)' : 'translateX(' + value + ')';
      } else {
        this.slider.style[ this.originSide ] = value;
      }
    };

    proto.positionSliderAtSelected = function() {
      var selectedCell = this.cells[ this.selectedIndex ];
      this.x = -selectedCell.target;
      this.positionSlider();
    };

    proto.getPositionValue = function( position ) {
      if ( this.options.percentPosition ) {
        // percent position, round to 2 digits, like 12.34%
        return ( Math.round( ( position / this.size.innerWidth ) * 10000 ) * 0.01 )+ '%';
      } else {
        // pixel positioning
        return Math.round( position ) + 'px';
      }
    };

    proto.settle = function( previousX ) {
      // keep track of frames where x hasn't moved
      if ( !this.isPointerDown && Math.round( this.x * 100 ) == Math.round( previousX * 100 ) ) {
        this.restingFrames++;
      }
      // stop animating if resting for 3 or more frames
      if ( this.restingFrames > 2 ) {
        this.isAnimating = false;
        delete this.isFreeScrolling;
        // render position with translateX when settled
        if ( is3d ) {
          this.positionSlider();
        }
        this.dispatchEvent('settle');
      }
    };

    proto.shiftWrapCells = function( x ) {
      // shift before cells
      var beforeGap = this.cursorPosition + x;
      this._shiftCells( this.beforeShiftCells, beforeGap, -1 );
      // shift after cells
      var afterGap = this.size.innerWidth - ( x + this.slideableWidth + this.cursorPosition );
      this._shiftCells( this.afterShiftCells, afterGap, 1 );
    };

    proto._shiftCells = function( cells, gap, shift ) {
      for ( var i=0, len = cells.length; i < len; i++ ) {
        var cell = cells[i];
        var cellShift = gap > 0 ? shift : 0;
        cell.wrapShift( cellShift );
        gap -= cell.size.outerWidth;
      }
    };

    proto._unshiftCells = function( cells ) {
      if ( !cells || !cells.length ) {
        return;
      }
      for ( var i=0, len = cells.length; i < len; i++ ) {
        cells[i].wrapShift( 0 );
      }
    };

    // -------------------------- physics -------------------------- //

    proto.updatePhysics = function() {
      this.velocity += this.accel;
      this.x += this.velocity;
      this.velocity *= this.getFrictionFactor();
      // reset acceleration
      this.accel = 0;
    };

    proto.applyForce = function( force ) {
      this.accel += force;
    };

    proto.getFrictionFactor = function() {
      return 1 - this.options[ this.isFreeScrolling ? 'freeScrollFriction' : 'friction' ];
    };


    proto.getRestingPosition = function() {
      // my thanks to Steven Wittens, who simplified this math greatly
      return this.x + this.velocity / ( 1 - this.getFrictionFactor() );
    };


    proto.applySelectedAttraction = function() {
      // do not attract if pointer down or no cells
      if ( this.isPointerDown || this.isFreeScrolling || !this.cells.length ) {
        return;
      }
      var cell = this.cells[ this.selectedIndex ];
      var wrap = this.options.wrapAround ?
        this.slideableWidth * Math.floor( this.selectedIndex / this.cells.length ) : 0;
      var distance = ( cell.target + wrap ) * -1 - this.x;
      var force = distance * this.options.selectedAttraction;
      this.applyForce( force );
    };

    return proto;

    }));

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( 'flickity/js/cell-change',[
          './utils'
        ], function( utils ) {
          return factory( window, utils );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('./utils')
        );
      } else {
        // browser global
        window.Flickity = window.Flickity || {};
        window.Flickity.cellChangePrototype = factory(
          window,
          window.utils
        );
      }

    })( window, function factory( window, U ) {



    // append cells to a document fragment
    function getCellsFragment( cells ) {
      var fragment = document.createDocumentFragment();
      for ( var i=0, len = cells.length; i < len; i++ ) {
        var cell = cells[i];
        fragment.appendChild( cell.element );
      }
      return fragment;
    }

    // -------------------------- cell change prototype -------------------------- //

    var proto = {};

    /**
     * Insert, prepend, or append cells
     * @param {Element, Array, NodeList} elems
     * @param {Integer} index
     */
    proto.insert = function( elems, index ) {
      var cells = this._makeCells( elems );
      if ( !cells || !cells.length ) {
        return;
      }
      var len = this.cells.length;
      // default to append
      index = index === undefined ? len : index;
      // add cells with document fragment
      var fragment = getCellsFragment( cells );
      // append to slider
      var isAppend = index == len;
      if ( isAppend ) {
        this.slider.appendChild( fragment );
      } else {
        var insertCellElement = this.cells[ index ].element;
        this.slider.insertBefore( fragment, insertCellElement );
      }
      // add to this.cells
      if ( index === 0 ) {
        // prepend, add to start
        this.cells = cells.concat( this.cells );
      } else if ( isAppend ) {
        // append, add to end
        this.cells = this.cells.concat( cells );
      } else {
        // insert in this.cells
        var endCells = this.cells.splice( index, len - index );
        this.cells = this.cells.concat( cells ).concat( endCells );
      }

      this._sizeCells( cells );
      this._cellAddedRemoved( index );
    };

    proto.append = function( elems ) {
      this.insert( elems, this.cells.length );
    };

    proto.prepend = function( elems ) {
      this.insert( elems, 0 );
    };

    /**
     * Remove cells
     * @param {Element, Array, NodeList} elems
     */
    proto.remove = function( elems ) {
      var cells = this.getCells( elems );
      for ( var i=0, len = cells.length; i < len; i++ ) {
        var cell = cells[i];
        cell.remove();
        // remove item from collection
        U.removeFrom( cell, this.cells );
      }

      if ( cells.length ) {
        // update stuff
        this._cellAddedRemoved( 0 );
      }
    };

    // updates when cells are added or removed
    proto._cellAddedRemoved = function( index ) {
      // update page dots
      if ( this.pageDots ) {
        this.pageDots.setDots();
      }
      // TODO cell is removed before the selected cell, adjust selectedIndex by -1
      this.selectedIndex = Math.max( 0, Math.min( this.cells.length - 1, this.selectedIndex ) );

      this.cellChange( index );
    };

    /**
     * logic to be run after a cell's size changes
     * @param {Element} elem - cell's element
     */
    proto.cellSizeChange = function( elem ) {
      var cell = this.getCell( elem );
      if ( !cell ) {
        return;
      }
      cell.getSize();

      var index = U.indexOf( this.cells, cell );
      this.cellChange( index );
    };

    /**
     * logic any time a cell is changed: added, removed, or size changed
     * @param {Integer} index - index of the changed cell, optional
     */
    proto.cellChange = function( index ) {
      // TODO maybe always size all cells unless isSkippingSizing
      // size all cells if necessary
      // if ( !isSkippingSizing ) {
      //   this._sizeCells( this.cells );
      // }

      index = index || 0;

      this._positionCells( index );
      this._getWrapShiftCells();
      this.setContainerSize();
      // position slider
      if ( this.options.freeScroll ) {
        this.positionSlider();
      } else {
        this.select( this.selectedIndex );
      }
    };

    // -----  ----- //

    return proto;

    });

    /*!
     * Flickity v0.1.0
     * Touch, responsive, flickable galleries
     * http://flickity.metafizzy.co
     * Copyright 2015 Metafizzy
     */

    ( function( window, factory ) {
      
      // universal module definition

      if ( typeof define == 'function' && define.amd ) {
        // AMD
        define( [
          'classie/classie',
          'eventEmitter/EventEmitter',
          'eventie/eventie',
          'get-size/get-size',
          'flickity/js/utils',
          'flickity/js/cell',
          'flickity/js/prev-next-button',
          'flickity/js/page-dots',
          'flickity/js/player',
          'flickity/js/drag',
          'flickity/js/animate',
          'flickity/js/cell-change'
        ], function( classie, EventEmitter, eventie, getSize, U, Cell, PrevNextButton, PageDots, Player, dragPrototype, animatePrototype, cellChangePrototype ) {
          return factory( window, classie, EventEmitter, eventie, getSize, U, Cell, PrevNextButton, PageDots, Player, dragPrototype, animatePrototype, cellChangePrototype );
        });
      } else if ( typeof exports == 'object' ) {
        // CommonJS
        module.exports = factory(
          window,
          require('desandro-classie'),
          require('wolfy87-eventemitter'),
          require('eventie'),
          require('get-size'),
          require('./utils'),
          require('./cell'),
          require('./prev-next-button'),
          require('./page-dots'),
          require('./player'),
          require('./drag'),
          require('./animate'),
          require('./cell-change')
        );
      } else {
        // browser global
        var _Flickity = window.Flickity;

        window.Flickity = factory(
          window,
          window.classie,
          window.EventEmitter,
          window.eventie,
          window.getSize,
          window.utils,
          _Flickity.Cell,
          _Flickity.PrevNextButton,
          _Flickity.PageDots,
          _Flickity.Player,
          _Flickity.dragPrototype,
          _Flickity.animatePrototype,
          _Flickity.cellChangePrototype
        );
      }

    }( window, function factory( window, classie, EventEmitter, eventie, getSize,
      U, Cell, PrevNextButton, PageDots, Player, dragPrototype, animatePrototype,
      cellChangePrototype ) {



    // vars
    var jQuery = window.jQuery;
    var getComputedStyle = window.getComputedStyle;
    var console = window.console;
    var imagesLoaded = window.imagesLoaded;

    function moveChildren( fromElem, toElem ) {
      while ( fromElem.children.length ) {
        toElem.appendChild( fromElem.children[0] );
      }
    }

    // -------------------------- Flickity -------------------------- //

    // globally unique identifiers
    var GUID = 0;
    // internal store of all Flickity intances
    var instances = {};

    function Flickity( element, options ) {
      var queryElement = U.getQueryElement( element );
      if ( !queryElement ) {
        if ( console ) {
          console.error( 'Bad element for Flickity: ' + ( queryElement || element ) );
        }
        return;
      }
      this.element = queryElement;
      // add jQuery
      if ( jQuery ) {
        this.$element = jQuery( this.element );
      }
      // options
      this.options = U.extend( {}, this.constructor.defaults );
      this.option( options );

      // kick things off
      this._create();
    }

    Flickity.defaults = {
      accessibility: true,
      // autoPlay: undefined,
      freeScrollFriction: 0.075, // friction when free-scrolling
      friction: 0.28, // friction when selecting
      cellAlign: 'center',
      // cellSelector: undefined,
      // contain: false,
      draggable: true,
      // initialIndex: 0,
      // imagesLoaded: false,
      percentPosition: true,
      pageDots: true,
      prevNextButtons: true,
      resizeBound: true,
      // watcCSS: false,
      // wrapAround: false,
      selectedAttraction: 0.025,
      leftArrowText: 'ā†', // text for prev/next button when no SVG support
      rightArrowText: 'ā†’'
    };

    // inherit EventEmitter
    U.extend( Flickity.prototype, EventEmitter.prototype );

    Flickity.prototype._create = function() {
      // add id for Flickity.data
      var id = this.guid = ++GUID;
      this.element.flickityGUID = id; // expando
      instances[ id ] = this; // associate via id
      // initial properties
      this.selectedIndex = this.options.initialIndex || 0;
      // how many frames slider has been in same position
      this.restingFrames = 0;
      // initial physics properties
      this.x = 0;
      this.velocity = 0;
      this.accel = 0;
      this.originSide = this.options.rightToLeft ? 'right' : 'left';
      // create viewport & slider
      this.viewport = document.createElement('div');
      this.viewport.className = 'flickity-viewport';
      this._createSlider();
      // create prev/next buttons, page dots, and player
      if ( this.options.prevNextButtons ) {
        this.prevButton = new PrevNextButton( -1, this );
        this.nextButton = new PrevNextButton( 1, this );
      }
      if ( this.options.pageDots ) {
        this.pageDots = new PageDots( this );
      }
      this.player = new Player( this );

      if ( this.options.resizeBound || this.options.watchCSS ) {
        eventie.bind( window, 'resize', this );
      }

      if ( this.options.watchCSS ) {
        this.watchCSS();
      } else {
        this.activate();
      }

    };

//     // run after Flickity has initialized
// document.addEventListener('DOMContentLoaded', function () {
//   // Try to find the Flickity root element (adjust selector if yours is different)
//   var carouselEl =
//     document.querySelector('.main-carousel') ||              // common
//     document.querySelector('.flickity-enabled') ||           // after init
//     (document.querySelector('.flickity-viewport') ? document.querySelector('.flickity-viewport').parentElement : null);

//   if (!carouselEl || !window.Flickity) return;

//   var flkty = Flickity.data(carouselEl);
//   if (!flkty) return;

//   // 1) Make taps on links work even when Flickity hijacks touch
//   flkty.on('staticClick', function (event) {
//     if (!event) return;
//     var link = event.target && event.target.closest && event.target.closest('a');
//     if (!link) return;

//     var href = link.getAttribute('href');
//     if (!href) return;

//     // Navigate manually because default might be prevented
//     if (href.startsWith('#')) {
//       // support anchors like "#page/4"
//       location.hash = href.slice(1);
//     } else {
//       window.location.href = href;
//     }
//   });

//   // 2) Be a bit more forgiving with tiny finger movement on mobile
//   try { flkty.options.dragThreshold = 10; } catch (e) {}
// });

document.addEventListener('DOMContentLoaded', function () {
  var carouselEl =
    document.querySelector('.main-carousel') ||
    document.querySelector('.flickity-enabled') ||
    (document.querySelector('.flickity-viewport') ? document.querySelector('.flickity-viewport').parentElement : null);

  if (!carouselEl || !window.Flickity) return;

  var flkty = Flickity.data(carouselEl);
  if (!flkty) return;

  // Catch any static click inside a Flickity cell
  flkty.on('staticClick', function (event) {
    if (!event || !event.target) return;

    // Trigger the element's default click behavior
    event.target.click();
  });

  // Allow a little finger movement on mobile
  try { flkty.options.dragThreshold = 10; } catch (e) {}
});

    /**
     * set options
     * @param {Object} opts
     */
    Flickity.prototype.option = function( opts ) {
      U.extend( this.options, opts );
    };

    Flickity.prototype.activate = function() {
      if ( this.isActive ) {
        return;
      }
      this.isActive = true;
      classie.add( this.element, 'flickity-enabled' );
      // move children to slider
      moveChildren( this.element, this.slider );
      this.viewport.appendChild( this.slider );
      this.element.appendChild( this.viewport );

      this.getSize();
      // get cells from children
      this.reloadCells();
      this.setContainerSize();
      // activate prev/next buttons, page dots
      if ( this.prevButton ) {
        this.prevButton.activate();
      }
      if ( this.nextButton ) {
        this.nextButton.activate();
      }
      if ( this.pageDots ) {
        this.pageDots.activate();
      }
      // player
      if ( this.options.autoPlay ) {
        this.player.play();
        // add hover listeners
        eventie.bind( this.element, 'mouseenter', this );
        // TODO add event for pointer enter
      }

      this.positionSliderAtSelected();
      this.select( this.selectedIndex );

      this.imagesLoaded();

      // events
      this.bindDrag();

      if ( this.options.accessibility ) {
        // allow element to focusable
        this.element.tabIndex = 0;
        // listen for key presses
        eventie.bind( this.element, 'keydown', this );
      }
    };

    // slider positions the cells
    Flickity.prototype._createSlider = function() {
      // slider element does all the positioning
      var slider = document.createElement('div');
      slider.className = 'flickity-slider';
      slider.style[ this.originSide ] = 0;
      this.slider = slider;
    };

    // goes through all children
    Flickity.prototype.reloadCells = function() {
      // collection of item elements
      this.cells = this._makeCells( this.slider.children );
      this.positionCells( this.cells );
      this._getWrapShiftCells();
      this.setContainerSize();
    };

    /**
     * turn elements into Flickity.Cells
     * @param {Array or NodeList or HTMLElement} elems
     * @returns {Array} items - collection of new Flickity Cells
     */
    Flickity.prototype._makeCells = function( elems ) {
      var cellElems = U.filterFindElements( elems, this.options.cellSelector );

      // create new Flickity for collection
      var cells = [];
      for ( var i=0, len = cellElems.length; i < len; i++ ) {
        var elem = cellElems[i];
        var cell = new Cell( elem, this );
        cells.push( cell );
      }

      return cells;
    };

    Flickity.prototype.getLastCell = function() {
      return this.cells[ this.cells.length - 1 ];
    };

    // positions all cells
    Flickity.prototype.positionCells = function() {
      // size all cells
      this._sizeCells( this.cells );
      // position all cells
      this._positionCells( 0 );
    };

    /**
     * position certain cells
     * @param {Integer} index - which cell to start with
     */
    Flickity.prototype._positionCells = function( index ) {
      // also measure maxCellHeight
      // start 0 if positioning all cells
      this.maxCellHeight = index ? this.maxCellHeight || 0 : 0;
      var cellX = 0;
      // get cellX
      if ( index > 0 ) {
        var startCell = this.cells[ index - 1 ];
        cellX = startCell.x + startCell.size.outerWidth;
      }
      var cell;
      for ( var len = this.cells.length, i=index; i < len; i++ ) {
        cell = this.cells[i];
        cell.setPosition( cellX );
        cellX += cell.size.outerWidth;
        this.maxCellHeight = Math.max( cell.size.outerHeight, this.maxCellHeight );
      }
      // keep track of cellX for wrap-around
      this.slideableWidth = cellX;
      // contain cell target
      this._containCells();
    };

    /**
     * cell.getSize() on multiple cells
     * @param {Array} cells
     */
    Flickity.prototype._sizeCells = function( cells ) {
      for ( var i=0, len = cells.length; i < len; i++ ) {
        var cell = cells[i];
        cell.getSize();
      }
    };

    Flickity.prototype.getSize = function() {
      this.size = getSize( this.element );
      this.setCellAlign();
      this.cursorPosition = this.size.innerWidth * this.cellAlign;
    };

    var cellAlignShorthands = {
      // cell align, then based on origin side
      center: {
        left: 0.5,
        right: 0.5
      },
      left: {
        left: 0,
        right: 1
      },
      right: {
        right: 0,
        left: 1
      }
    };

    Flickity.prototype.setCellAlign = function() {
      var shorthand = cellAlignShorthands[ this.options.cellAlign ];
      this.cellAlign = shorthand ? shorthand[ this.originSide ] : this.options.cellAlign;
    };

    Flickity.prototype.setContainerSize = function() {
      this.viewport.style.height = this.maxCellHeight + 'px';
    };

    Flickity.prototype._getWrapShiftCells = function() {
      // only for wrap-around
      if ( !this.options.wrapAround ) {
        return;
      }
      // unshift previous cells
      this._unshiftCells( this.beforeShiftCells );
      this._unshiftCells( this.afterShiftCells );
      // get before cells
      // initial gap
      var gapX = this.cursorPosition;
      var cellIndex = this.cells.length - 1;
      this.beforeShiftCells = this._getGapCells( gapX, cellIndex, -1 );
      // get after cells
      // ending gap between last cell and end of gallery viewport
      gapX = this.size.innerWidth - this.cursorPosition;
      // start cloning at first cell, working forwards
      this.afterShiftCells = this._getGapCells( gapX, 0, 1 );
    };

    Flickity.prototype._getGapCells = function( gapX, cellIndex, increment ) {
      // keep adding cells until the cover the initial gap
      var cells = [];
      while ( gapX > 0 ) {
        var cell = this.cells[ cellIndex ];
        if ( !cell ) {
          break;
        }
        cells.push( cell );
        cellIndex += increment;
        gapX -= cell.size.outerWidth;
      }
      return cells;
    };

    // ----- contain ----- //

    // contain cell targets so no excess sliding
    Flickity.prototype._containCells = function() {
      if ( !this.options.contain || this.options.wrapAround ) {
        return;
      }
      // end limit
      var lastCell = this.getLastCell();
      var endMargin = this.options.rightToLeft ? 'marginLeft' : 'marginRight';
      var contentWidth = this.slideableWidth - lastCell.size[ endMargin ];
      var endLimit = contentWidth - this.size.innerWidth * ( 1 - this.cellAlign );
      // contain each cell target
      for ( var i=0, len = this.cells.length; i < len; i++ ) {
        var cell = this.cells[i];
        // reset default target
        cell.setDefaultTarget();
        cell.target = Math.max( cell.target, this.cursorPosition );
        cell.target = Math.min( cell.target, endLimit );
      }
    };

    // -----  ----- //

    /**
     * emits events via eventEmitter and jQuery events
     * @param {String} type - name of event
     * @param {Event} event - original event
     * @param {Array} args - extra arguments
     */
    Flickity.prototype.dispatchEvent = function( type, event, args ) {
      var emitArgs = [ event ].concat( args );
      this.emitEvent( type, emitArgs );

      if ( jQuery && this.$element ) {
        if ( event ) {
          // create jQuery event
          var $event = jQuery.Event( event );
          $event.type = type;
          this.$element.trigger( $event, args );
        } else {
          // just trigger with type if no event available
          this.$element.trigger( type, args );
        }
      }
    };

    // -------------------------- select -------------------------- //

    /**
     * @param {Integer} index - index of the cell
     * @param {Boolean} isWrap - will wrap-around to last/first if at the end
     */
    Flickity.prototype.select = function( index, isWrap ) {
      if ( !this.isActive ) {
        return;
      }
      // wrap position so slider is within normal area
      if ( this.options.wrapAround ) {
        if ( index < 0 ) {
          this.x -= this.slideableWidth;
        } else if ( index >= this.cells.length ) {
          this.x += this.slideableWidth;
        }
      }

      if ( this.options.wrapAround || isWrap ) {
        index = U.modulo( index, this.cells.length );
      }

      if ( this.cells[ index ] ) {
        this.selectedIndex = index;
        this.setSelectedCell();
        this.startAnimation();
        this.dispatchEvent('select');
      }
    };

    Flickity.prototype.previous = function( isWrap ) {
      this.select( this.selectedIndex - 1, isWrap );
    };

    Flickity.prototype.next = function( isWrap ) {
      this.select( this.selectedIndex + 1, isWrap );
    };

    Flickity.prototype.updatePrevNextButtons = function() {
      if ( this.prevButton ) {
        this.prevButton.update();
      }
      if ( this.nextButton ) {
        this.nextButton.update();
      }
    };

    Flickity.prototype.setSelectedCell = function() {
      this._removeSelectedCellClass();
      this.selectedCell = this.cells[ this.selectedIndex ];
      classie.add( this.selectedCell.element, 'is-selected' );
    };

    Flickity.prototype._removeSelectedCellClass = function() {
      if ( this.selectedCell ) {
        classie.remove( this.selectedCell.element, 'is-selected' );
      }
    };

    // on button clicks and ui changes
    // stop player and stop free scrolling
    Flickity.prototype.uiChange = function() {
      this.player.stop();
      delete this.isFreeScrolling;
    };

    // -------------------------- images -------------------------- //

    // TODO move out this repo to avoid problems with imagesLoaded dependency
    Flickity.prototype.imagesLoaded = function() {
      if ( !this.options.imagesLoaded || !imagesLoaded ) {
        return;
      }
      var _this = this;
      function onImagesLoadedProgress( instance, image ) {
        // check if image is a cell
        var cell = _this.getCell( image.img );
        // otherwise get its parents
        var cellElem = cell.element || U.getParent( image.img, '.flickity-slider > *' );
        _this.cellSizeChange( cellElem );
      }
      imagesLoaded( this.slider ).on( 'progress', onImagesLoadedProgress );
    };

    // -------------------------- get cells -------------------------- //

    /**
     * get Flickity.Cell, given an Element
     * @param {Element} elem
     * @returns {Flickity.Cell} item
     */
    Flickity.prototype.getCell = function( elem ) {
      // loop through cells to get the one that matches
      for ( var i=0, len = this.cells.length; i < len; i++ ) {
        var cell = this.cells[i];
        if ( cell.element == elem ) {
          return cell;
        }
      }
    };

    /**
     * get collection of Flickity.Cells, given Elements
     * @param {Element, Array, NodeList} elems
     * @returns {Array} cells - Flickity.Cells
     */
    Flickity.prototype.getCells = function( elems ) {
      elems = U.makeArray( elems );
      var cells = [];
      for ( var i=0, len = elems.length; i < len; i++ ) {
        var elem = elems[i];
        var cell = this.getCell( elem );
        if ( cell ) {
          cells.push( cell );
        }
      }
      return cells;
    };

    // -------------------------- events -------------------------- //

    // ----- resize ----- //

    Flickity.prototype.onresize = function() {
      this.watchCSS();
      this.resize();
    };

    U.debounceMethod( Flickity, 'onresize', 150 );

    Flickity.prototype.resize = function() {
      if ( !this.isActive ) {
        return;
      }
      this.getSize();
      // wrap values
      if ( this.options.wrapAround ) {
        this.x = U.modulo( this.x, this.slideableWidth );
      }
      this.positionCells();
      this._getWrapShiftCells();
      this.setContainerSize();
      this.positionSliderAtSelected();
    };

    var supportsConditionalCSS = Flickity.supportsConditionalCSS = ( function() {
      var supports;
      return function checkSupport() {
        if ( supports !== undefined ) {
          return supports;
        }
        if ( !getComputedStyle ) {
          supports = false;
          return;
        }
        // style body's :after and check that
        var style = document.createElement('style');
        var cssText = document.createTextNode('body:after { content: "foo"; display: none; }');
        style.appendChild( cssText );
        document.head.appendChild( style );
        var afterContent = getComputedStyle( document.body, ':after' ).content;
        // check if able to get :after content
        supports = afterContent.indexOf('foo') != -1;
        document.head.removeChild( style );
        return supports;
      };
    })();

    // watches the :after property, activates/deactivates
    Flickity.prototype.watchCSS = function() {
      var watchOption = this.options.watchCSS;
      if ( !watchOption ) {
        return;
      }
      var supports = supportsConditionalCSS();
      if ( !supports ) {
        // activate if watch option is fallbackOn
        var method = watchOption == 'fallbackOn' ? 'activate' : 'deactivate';
        this[ method ]();
        return;
      }

      var afterContent = getComputedStyle( this.element, ':after' ).content;
      // activate if :after { content: 'flickity' }
      if ( afterContent.indexOf('flickity') != -1 ) {
        this.activate();
      } else {
        this.deactivate();
      }
    };

    // ----- keydown ----- //

    // go previous/next if left/right keys pressed
    Flickity.prototype.onkeydown = function( event ) {
      // only work if element is in focus
      if ( !this.options.accessibility ||
        ( document.activeElement && document.activeElement != this.element ) ) {
        return;
      }

      if ( event.keyCode == 37 ) {
        // go left
        var leftMethod = this.options.rightToLeft ? 'next' : 'previous';
        this.uiChange();
        this[ leftMethod ]();
      } else if ( event.keyCode == 39 ) {
        // go right
        var rightMethod = this.options.rightToLeft ? 'previous' : 'next';
        this.uiChange();
        this[ rightMethod ]();
      }
    };

    // ----- mouseenter/leave ----- //

    // pause auto-play on hover
    Flickity.prototype.onmouseenter = function() {
      this.player.pause();
      eventie.bind( this.element, 'mouseleave', this );
    };

    // resume auto-play on hover off
    Flickity.prototype.onmouseleave = function() {
      this.player.unpause();
      eventie.unbind( this.element, 'mouseleave', this );
    };

    // -------------------------- destroy -------------------------- //

    // deactivate all Flickity functionality, but keep stuff available
    Flickity.prototype.deactivate = function() {
      if ( !this.isActive ) {
        return;
      }
      classie.remove( this.element, 'flickity-enabled' );
      // destroy cells
      for ( var i=0, len = this.cells.length; i < len; i++ ) {
        var cell = this.cells[i];
        cell.destroy();
      }
      this._removeSelectedCellClass();
      this.element.removeChild( this.viewport );
      // move child elements back into element
      moveChildren( this.slider, this.element );
      // deactivate prev/next buttons, page dots; stop player
      if ( this.prevButton ) {
        this.prevButton.deactivate();
      }
      if ( this.nextButton ) {
        this.nextButton.deactivate();
      }
      if ( this.pageDots ) {
        this.pageDots.deactivate();
      }
      this.player.stop();
      // unbind events
      this.unbindDrag();
      if ( this.options.accessibility ) {
        this.element.removeAttribute('tabIndex');
        eventie.unbind( this.element, 'keydown', this );
      }
      // set flags
      this.isActive = false;
      this.isAnimating = false;
    };

    Flickity.prototype.destroy = function() {
      this.deactivate();
      if ( this.options.resizeBound || this.options.watch ) {
        eventie.unbind( window, 'resize', this );
      }
      delete this.element.flickityGUID;
      delete instances[ this.guid ];
    };

    // -------------------------- prototype -------------------------- //

    U.extend( Flickity.prototype, dragPrototype );
    U.extend( Flickity.prototype, animatePrototype );
    U.extend( Flickity.prototype, cellChangePrototype );

    // -------------------------- extras -------------------------- //

    /**
     * get Flickity instance from element
     * @param {Element} elem
     * @returns {Flickity}
     */
    Flickity.data = function( elem ) {
      elem = U.getQueryElement( elem );
      var id = elem && elem.flickityGUID;
      return id && instances[ id ];
    };

    U.htmlInit( Flickity, 'flickity' );

    if ( jQuery && jQuery.bridget ) {
      jQuery.bridget( 'flickity', Flickity );
    }

    // make classes accessible
    Flickity.Cell = Cell;
    Flickity.PrevNextButton = PrevNextButton;
    Flickity.PageDots = PageDots;
    Flickity.Player = Player;

    return Flickity;

    }));



        /* ========================================================================
         * Bootstrap: tooltip.js v3.2.0
         * http://getbootstrap.com/javascript/#tooltip
         * Inspired by the original jQuery.tipsy by Jason Frame
         * ========================================================================
         * Copyright 2011-2014 Twitter, Inc.
         * Licensed under MIT (https://github.com/twbs/bootstrap/blob/master/LICENSE)
         * ======================================================================== */


        +function ($) {
          'use strict';

          // TOOLTIP PUBLIC CLASS DEFINITION
          // ===============================

          var Tooltip = function (element, options) {
            this.type       =
            this.options    =
            this.enabled    =
            this.timeout    =
            this.hoverState =
            this.$element   = null

            this.init('tooltip', element, options)
          }

          Tooltip.VERSION  = '3.2.0'

          Tooltip.DEFAULTS = {
            animation: true,
            placement: 'top',
            selector: false,
            template: '<div class="tooltip" role="tooltip"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div>',
            trigger: 'hover focus',
            title: '',
            delay: 0,
            html: false,
            container: false,
            viewport: {
              selector: 'body',
              padding: 0
            }
          }

          Tooltip.prototype.init = function (type, element, options) {
            this.enabled   = true
            this.type      = type
            this.$element  = $(element)
            this.options   = this.getOptions(options)
            this.$viewport = this.options.viewport && $(this.options.viewport.selector || this.options.viewport)

            var triggers = this.options.trigger.split(' ')

            for (var i = triggers.length; i--;) {
              var trigger = triggers[i]

              if (trigger == 'click') {
                this.$element.on('click.' + this.type, this.options.selector, $.proxy(this.toggle, this))
              } else if (trigger != 'manual') {
                var eventIn  = trigger == 'hover' ? 'mouseenter' : 'focusin'
                var eventOut = trigger == 'hover' ? 'mouseleave' : 'focusout'

                this.$element.on(eventIn  + '.' + this.type, this.options.selector, $.proxy(this.enter, this))
                this.$element.on(eventOut + '.' + this.type, this.options.selector, $.proxy(this.leave, this))
              }
            }

            this.options.selector ?
              (this._options = $.extend({}, this.options, { trigger: 'manual', selector: '' })) :
              this.fixTitle()
          }

          Tooltip.prototype.getDefaults = function () {
            return Tooltip.DEFAULTS
          }

          Tooltip.prototype.getOptions = function (options) {
            options = $.extend({}, this.getDefaults(), this.$element.data(), options)

            if (options.delay && typeof options.delay == 'number') {
              options.delay = {
                show: options.delay,
                hide: options.delay
              }
            }

            return options
          }

          Tooltip.prototype.getDelegateOptions = function () {
            var options  = {}
            var defaults = this.getDefaults()

            this._options && $.each(this._options, function (key, value) {
              if (defaults[key] != value) options[key] = value
            })

            return options
          }

          Tooltip.prototype.enter = function (obj) {
            var self = obj instanceof this.constructor ?
              obj : $(obj.currentTarget).data('bs.' + this.type)

            if (!self) {
              self = new this.constructor(obj.currentTarget, this.getDelegateOptions())
              $(obj.currentTarget).data('bs.' + this.type, self)
            }

            clearTimeout(self.timeout)

            self.hoverState = 'in'

            if (!self.options.delay || !self.options.delay.show) return self.show()

            self.timeout = setTimeout(function () {
              if (self.hoverState == 'in') self.show()
            }, self.options.delay.show)
          }

          Tooltip.prototype.leave = function (obj) {
            var self = obj instanceof this.constructor ?
              obj : $(obj.currentTarget).data('bs.' + this.type)

            if (!self) {
              self = new this.constructor(obj.currentTarget, this.getDelegateOptions())
              $(obj.currentTarget).data('bs.' + this.type, self)
            }

            clearTimeout(self.timeout)

            self.hoverState = 'out'

            if (!self.options.delay || !self.options.delay.hide) return self.hide()

            self.timeout = setTimeout(function () {
              if (self.hoverState == 'out') self.hide()
            }, self.options.delay.hide)
          }

          Tooltip.prototype.show = function () {
            var e = $.Event('show.bs.' + this.type)

            if (this.hasContent() && this.enabled) {
              this.$element.trigger(e)

              var inDom = $.contains(document.documentElement, this.$element[0])
              if (e.isDefaultPrevented() || !inDom) return
              var that = this

              var $tip = this.tip()

              var tipId = this.getUID(this.type)

              this.setContent()
              $tip.attr('id', tipId)
              this.$element.attr('aria-describedby', tipId)

              if (this.options.animation) $tip.addClass('fade')

              var placement = typeof this.options.placement == 'function' ?
                this.options.placement.call(this, $tip[0], this.$element[0]) :
                this.options.placement

              var autoToken = /\s?auto?\s?/i
              var autoPlace = autoToken.test(placement)
              if (autoPlace) placement = placement.replace(autoToken, '') || 'top'

              $tip
                .detach()
                .css({ top: 0, left: 0, display: 'block' })
                .addClass(placement)
                .data('bs.' + this.type, this)

              this.options.container ? $tip.appendTo(this.options.container) : $tip.insertAfter(this.$element)

              var pos          = this.getPosition()
              var actualWidth  = $tip[0].offsetWidth
              var actualHeight = $tip[0].offsetHeight

              if (autoPlace) {
                var orgPlacement = placement
                var $parent      = this.$element.parent()
                var parentDim    = this.getPosition($parent)

                placement = placement == 'bottom' && pos.top   + pos.height       + actualHeight - parentDim.scroll > parentDim.height ? 'top'    :
                            placement == 'top'    && pos.top   - parentDim.scroll - actualHeight < 0                                   ? 'bottom' :
                            placement == 'right'  && pos.right + actualWidth      > parentDim.width                                    ? 'left'   :
                            placement == 'left'   && pos.left  - actualWidth      < parentDim.left                                     ? 'right'  :
                            placement

                $tip
                  .removeClass(orgPlacement)
                  .addClass(placement)
              }

              var calculatedOffset = this.getCalculatedOffset(placement, pos, actualWidth, actualHeight)

              this.applyPlacement(calculatedOffset, placement)

              var complete = function () {
                that.$element.trigger('shown.bs.' + that.type)
                that.hoverState = null
              }

              $.support.transition && this.$tip.hasClass('fade') ?
                $tip
                  .one('bsTransitionEnd', complete)
                  .emulateTransitionEnd(150) :
                complete()
            }
          }

          Tooltip.prototype.applyPlacement = function (offset, placement) {
            var $tip   = this.tip()
            var width  = $tip[0].offsetWidth
            var height = $tip[0].offsetHeight

            // manually read margins because getBoundingClientRect includes difference
            var marginTop = parseInt($tip.css('margin-top'), 10)
            var marginLeft = parseInt($tip.css('margin-left'), 10)

            // we must check for NaN for ie 8/9
            if (isNaN(marginTop))  marginTop  = 0
            if (isNaN(marginLeft)) marginLeft = 0

            offset.top  = offset.top  + marginTop
            offset.left = offset.left + marginLeft

            // $.fn.offset doesn't round pixel values
            // so we use setOffset directly with our own function B-0
            $.offset.setOffset($tip[0], $.extend({
              using: function (props) {
                $tip.css({
                  top: Math.round(props.top),
                  left: Math.round(props.left)
                })
              }
            }, offset), 0)

            $tip.addClass('in')

            // check to see if placing tip in new offset caused the tip to resize itself
            var actualWidth  = $tip[0].offsetWidth
            var actualHeight = $tip[0].offsetHeight

            if (placement == 'top' && actualHeight != height) {
              offset.top = offset.top + height - actualHeight
            }

            var delta = this.getViewportAdjustedDelta(placement, offset, actualWidth, actualHeight)

            if (delta.left) offset.left += delta.left
            else offset.top += delta.top

            var arrowDelta          = delta.left ? delta.left * 2 - width + actualWidth : delta.top * 2 - height + actualHeight
            var arrowPosition       = delta.left ? 'left'        : 'top'
            var arrowOffsetPosition = delta.left ? 'offsetWidth' : 'offsetHeight'

            $tip.offset(offset)
            this.replaceArrow(arrowDelta, $tip[0][arrowOffsetPosition], arrowPosition)
          }

          Tooltip.prototype.replaceArrow = function (delta, dimension, position) {
            this.arrow().css(position, delta ? (50 * (1 - delta / dimension) + '%') : '')
          }

          Tooltip.prototype.setContent = function () {
            var $tip  = this.tip()
            var title = this.getTitle()

            $tip.find('.tooltip-inner')[this.options.html ? 'html' : 'text'](title)
            $tip.removeClass('fade in top bottom left right')
          }

          Tooltip.prototype.hide = function () {
            var that = this
            var $tip = this.tip()
            var e    = $.Event('hide.bs.' + this.type)

            this.$element.removeAttr('aria-describedby')

            function complete() {
              if (that.hoverState != 'in') $tip.detach()
              that.$element.trigger('hidden.bs.' + that.type)
            }

            this.$element.trigger(e)

            if (e.isDefaultPrevented()) return

            $tip.removeClass('in')

            $.support.transition && this.$tip.hasClass('fade') ?
              $tip
                .one('bsTransitionEnd', complete)
                .emulateTransitionEnd(150) :
              complete()

            this.hoverState = null

            return this
          }

          Tooltip.prototype.fixTitle = function () {
            var $e = this.$element
            if ($e.attr('title') || typeof ($e.attr('data-original-title')) != 'string') {
              $e.attr('data-original-title', $e.attr('title') || '').attr('title', '')
            }
          }

          Tooltip.prototype.hasContent = function () {
            return this.getTitle()
          }

          Tooltip.prototype.getPosition = function ($element) {
            $element   = $element || this.$element
            var el     = $element[0]
            var isBody = el.tagName == 'BODY'
            return $.extend({}, (typeof el.getBoundingClientRect == 'function') ? el.getBoundingClientRect() : null, {
              scroll: isBody ? document.documentElement.scrollTop || document.body.scrollTop : $element.scrollTop(),
              width:  isBody ? $(window).width()  : $element.outerWidth(),
              height: isBody ? $(window).height() : $element.outerHeight()
            }, isBody ? { top: 0, left: 0 } : $element.offset())
          }

          Tooltip.prototype.getCalculatedOffset = function (placement, pos, actualWidth, actualHeight) {
            return placement == 'bottom' ? { top: pos.top + pos.height,   left: pos.left + pos.width / 2 - actualWidth / 2  } :
                   placement == 'top'    ? { top: pos.top - actualHeight, left: pos.left + pos.width / 2 - actualWidth / 2  } :
                   placement == 'left'   ? { top: pos.top + pos.height / 2 - actualHeight / 2, left: pos.left - actualWidth } :
                /* placement == 'right' */ { top: pos.top + pos.height / 2 - actualHeight / 2, left: pos.left + pos.width   }

          }

          Tooltip.prototype.getViewportAdjustedDelta = function (placement, pos, actualWidth, actualHeight) {
            var delta = { top: 0, left: 0 }
            if (!this.$viewport) return delta

            var viewportPadding = this.options.viewport && this.options.viewport.padding || 0
            var viewportDimensions = this.getPosition(this.$viewport)

            if (/right|left/.test(placement)) {
              var topEdgeOffset    = pos.top - viewportPadding - viewportDimensions.scroll
              var bottomEdgeOffset = pos.top + viewportPadding - viewportDimensions.scroll + actualHeight
              if (topEdgeOffset < viewportDimensions.top) { // top overflow
                delta.top = viewportDimensions.top - topEdgeOffset
              } else if (bottomEdgeOffset > viewportDimensions.top + viewportDimensions.height) { // bottom overflow
                delta.top = viewportDimensions.top + viewportDimensions.height - bottomEdgeOffset
              }
            } else {
              var leftEdgeOffset  = pos.left - viewportPadding
              var rightEdgeOffset = pos.left + viewportPadding + actualWidth
              if (leftEdgeOffset < viewportDimensions.left) { // left overflow
                delta.left = viewportDimensions.left - leftEdgeOffset
              } else if (rightEdgeOffset > viewportDimensions.width) { // right overflow
                delta.left = viewportDimensions.left + viewportDimensions.width - rightEdgeOffset
              }
            }

            return delta
          }

          Tooltip.prototype.getTitle = function () {
            var title
            var $e = this.$element
            var o  = this.options

            title = $e.attr('data-original-title')
              || (typeof o.title == 'function' ? o.title.call($e[0]) :  o.title)

            return title
          }

          Tooltip.prototype.getUID = function (prefix) {
            do prefix += ~~(Math.random() * 1000000)
            while (document.getElementById(prefix))
            return prefix
          }

          Tooltip.prototype.tip = function () {
            return (this.$tip = this.$tip || $(this.options.template))
          }

          Tooltip.prototype.arrow = function () {
            return (this.$arrow = this.$arrow || this.tip().find('.tooltip-arrow'))
          }

          Tooltip.prototype.validate = function () {
            if (!this.$element[0].parentNode) {
              this.hide()
              this.$element = null
              this.options  = null
            }
          }

          Tooltip.prototype.enable = function () {
            this.enabled = true
          }

          Tooltip.prototype.disable = function () {
            this.enabled = false
          }

          Tooltip.prototype.toggleEnabled = function () {
            this.enabled = !this.enabled
          }

          Tooltip.prototype.toggle = function (e) {
            var self = this
            if (e) {
              self = $(e.currentTarget).data('bs.' + this.type)
              if (!self) {
                self = new this.constructor(e.currentTarget, this.getDelegateOptions())
                $(e.currentTarget).data('bs.' + this.type, self)
              }
            }

            self.tip().hasClass('in') ? self.leave(self) : self.enter(self)
          }

          Tooltip.prototype.destroy = function () {
            clearTimeout(this.timeout)
            this.hide().$element.off('.' + this.type).removeData('bs.' + this.type)
          }


          // TOOLTIP PLUGIN DEFINITION
          // =========================

          function Plugin(option) {
            return this.each(function () {
              var $this   = $(this)
              var data    = $this.data('bs.tooltip')
              var options = typeof option == 'object' && option

              if (!data && option == 'destroy') return
              if (!data) $this.data('bs.tooltip', (data = new Tooltip(this, options)))
              if (typeof option == 'string') data[option]()
            })
          }

          var old = $.fn.tooltip

          $.fn.tooltip             = Plugin
          $.fn.tooltip.Constructor = Tooltip


          // TOOLTIP NO CONFLICT
          // ===================

          $.fn.tooltip.noConflict = function () {
            $.fn.tooltip = old
            return this
          }

        }(jQuery);

        /* ========================================================================
         * Bootstrap: dropdown.js v3.2.0
         * http://getbootstrap.com/javascript/#dropdowns
         * ========================================================================
         * Copyright 2011-2014 Twitter, Inc.
         * Licensed under MIT (https://github.com/twbs/bootstrap/blob/master/LICENSE)
         * ======================================================================== */


        +function ($) {
          'use strict';

          // DROPDOWN CLASS DEFINITION
          // =========================

          var backdrop = '.dropdown-backdrop'
          var toggle   = '[data-toggle="dropdown"]'
          var Dropdown = function (element) {
            $(element).on('click.bs.dropdown', this.toggle)
          }

          Dropdown.VERSION = '3.2.0'

          Dropdown.prototype.toggle = function (e) {
            var $this = $(this)

            if ($this.is('.disabled, :disabled')) return

            var $parent  = getParent($this)
            var isActive = $parent.hasClass('open')

            clearMenus()

            if (!isActive) {
              if ('ontouchstart' in document.documentElement && !$parent.closest('.navbar-nav').length) {
                // if mobile we use a backdrop because click events don't delegate
                $('<div class="dropdown-backdrop"/>').insertAfter($(this)).on('click', clearMenus)
              }

              var relatedTarget = { relatedTarget: this }
              $parent.trigger(e = $.Event('show.bs.dropdown', relatedTarget))

              if (e.isDefaultPrevented()) return

              $this.trigger('focus')

              $parent
                .toggleClass('open')
                .trigger('shown.bs.dropdown', relatedTarget)
                $("html").css("overflow", "auto");
            }

            return false
          }

          Dropdown.prototype.keydown = function (e) {
            if (!/(38|40|27)/.test(e.keyCode)) return

            var $this = $(this)

            e.preventDefault()
            e.stopPropagation()

            if ($this.is('.disabled, :disabled')) return

            var $parent  = getParent($this)
            var isActive = $parent.hasClass('open')

            if (!isActive || (isActive && e.keyCode == 27)) {
              if (e.which == 27) $parent.find(toggle).trigger('focus')
              return $this.trigger('click')
            }

            var desc = ' li:not(.divider):visible a'
            var $items = $parent.find('[role="menu"]' + desc + ', [role="listbox"]' + desc)

            if (!$items.length) return

            var index = $items.index($items.filter(':focus'))

            if (e.keyCode == 38 && index > 0)                 index--                        // up
            if (e.keyCode == 40 && index < $items.length - 1) index++                        // down
            if (!~index)                                      index = 0

            $items.eq(index).trigger('focus')
          }

          function clearMenus(e) {
            if (e && e.which === 3) return
            $(backdrop).remove()
            $(toggle).each(function () {
              var $parent = getParent($(this))
              var relatedTarget = { relatedTarget: this }
              if (!$parent.hasClass('open')) return
              $parent.trigger(e = $.Event('hide.bs.dropdown', relatedTarget))
              if (e.isDefaultPrevented()) return
              $parent.removeClass('open').trigger('hidden.bs.dropdown', relatedTarget)
            })
          }

          function getParent($this) {
            var selector = $this.attr('data-target')

            if (!selector) {
              selector = $this.attr('href')
              selector = selector && /#[A-Za-z]/.test(selector) && selector.replace(/.*(?=#[^\s]*$)/, '') // strip for ie7
            }

            var $parent = selector && $(selector)

            return $parent && $parent.length ? $parent : $this.parent()
          }


          // DROPDOWN PLUGIN DEFINITION
          // ==========================

          function Plugin(option) {
            return this.each(function () {
              var $this = $(this)
              var data  = $this.data('bs.dropdown')

              if (!data) $this.data('bs.dropdown', (data = new Dropdown(this)))
              if (typeof option == 'string') data[option].call($this)
            })
          }

          var old = $.fn.dropdown

          $.fn.dropdown             = Plugin
          $.fn.dropdown.Constructor = Dropdown


          // DROPDOWN NO CONFLICT
          // ====================

          $.fn.dropdown.noConflict = function () {
            $.fn.dropdown = old
            return this
          }


          // APPLY TO STANDARD DROPDOWN ELEMENTS
          // ===================================

          $(document)
            .on('click.bs.dropdown.data-api', clearMenus)
            .on('click.bs.dropdown.data-api', '.dropdown form', function (e) { e.stopPropagation() })
            .on('click.bs.dropdown.data-api', toggle, Dropdown.prototype.toggle)
            .on('keydown.bs.dropdown.data-api', toggle + ', [role="menu"], [role="listbox"]', Dropdown.prototype.keydown)

        }(jQuery);

        /* ========================================================================
         * Bootstrap: popover.js v3.2.0
         * http://getbootstrap.com/javascript/#popovers
         * ========================================================================
         * Copyright 2011-2014 Twitter, Inc.
         * Licensed under MIT (https://github.com/twbs/bootstrap/blob/master/LICENSE)
         * ======================================================================== */


        +function ($) {
          'use strict';

          // POPOVER PUBLIC CLASS DEFINITION
          // ===============================

          var Popover = function (element, options) {
            this.init('popover', element, options)
          }

          if (!$.fn.tooltip) throw new Error('Popover requires tooltip.js')

          Popover.VERSION  = '3.2.0'

          Popover.DEFAULTS = $.extend({}, $.fn.tooltip.Constructor.DEFAULTS, {
            placement: 'right',
            trigger: 'click',
            content: '',
            template: '<div class="popover" role="tooltip"><div class="arrow"></div><h3 class="popover-title"></h3><div class="popover-content"></div></div>'
          })


          // NOTE: POPOVER EXTENDS tooltip.js
          // ================================

          Popover.prototype = $.extend({}, $.fn.tooltip.Constructor.prototype)

          Popover.prototype.constructor = Popover

          Popover.prototype.getDefaults = function () {
            return Popover.DEFAULTS
          }

          Popover.prototype.setContent = function () {
            var $tip    = this.tip()
            var title   = this.getTitle()
            var content = this.getContent()

            $tip.find('.popover-title')[this.options.html ? 'html' : 'text'](title)
            $tip.find('.popover-content').empty()[ // we use append for html objects to maintain js events
              this.options.html ? (typeof content == 'string' ? 'html' : 'append') : 'text'
            ](content)

            $tip.removeClass('fade top bottom left right in')

            // IE8 doesn't accept hiding via the `:empty` pseudo selector, we have to do
            // this manually by checking the contents.
            if (!$tip.find('.popover-title').html()) $tip.find('.popover-title').hide()
          }

          Popover.prototype.hasContent = function () {
            return this.getTitle() || this.getContent()
          }

          Popover.prototype.getContent = function () {
            var $e = this.$element
            var o  = this.options

            return $e.attr('data-content')
              || (typeof o.content == 'function' ?
                    o.content.call($e[0]) :
                    o.content)
          }

          Popover.prototype.arrow = function () {
            return (this.$arrow = this.$arrow || this.tip().find('.arrow'))
          }

          Popover.prototype.tip = function () {
            if (!this.$tip) this.$tip = $(this.options.template)
            return this.$tip
          }


          // POPOVER PLUGIN DEFINITION
          // =========================

          function Plugin(option) {
            return this.each(function () {
              var $this   = $(this)
              var data    = $this.data('bs.popover')
              var options = typeof option == 'object' && option

              if (!data && option == 'destroy') return
              if (!data) $this.data('bs.popover', (data = new Popover(this, options)))
              if (typeof option == 'string') data[option]()
            })
          }

          var old = $.fn.popover

          $.fn.popover             = Plugin
          $.fn.popover.Constructor = Popover


          // POPOVER NO CONFLICT
          // ===================

          $.fn.popover.noConflict = function () {
            $.fn.popover = old
            return this
          }

        }(jQuery);

        /* ========================================================================
         * Bootstrap: modal.js v3.2.0
         * http://getbootstrap.com/javascript/#modals
         * ========================================================================
         * Copyright 2011-2014 Twitter, Inc.
         * Licensed under MIT (https://github.com/twbs/bootstrap/blob/master/LICENSE)
         * ======================================================================== */


        +function ($) {
          'use strict';

          // MODAL CLASS DEFINITION
          // ======================

          var Modal = function (element, options) {
            this.options        = options
            this.$body          = $(document.body)
            this.$element       = $(element)
            this.$backdrop      =
            this.isShown        = null
            this.scrollbarWidth = 0

            if (this.options.remote) {
              this.$element
                .find('.modal-content')
                .load(this.options.remote, $.proxy(function () {
                  this.$element.trigger('loaded.bs.modal')
                }, this))
            }
          }

          Modal.VERSION  = '3.2.0'

          Modal.DEFAULTS = {
            backdrop: true,
            keyboard: true,
            show: true
          }

          Modal.prototype.toggle = function (_relatedTarget) {
            return this.isShown ? this.hide() : this.show(_relatedTarget)
          }

          Modal.prototype.show = function (_relatedTarget) {
            var that = this
            var e    = $.Event('show.bs.modal', { relatedTarget: _relatedTarget })

            this.$element.trigger(e)

            if (this.isShown || e.isDefaultPrevented()) return

            this.isShown = true

            this.checkScrollbar()
            this.$body.addClass('modal-open')

            this.setScrollbar()
            this.escape()

            this.$element.on('click.dismiss.bs.modal', '[data-dismiss="modal"]', $.proxy(this.hide, this))

            this.backdrop(function () {
              var transition = $.support.transition && that.$element.hasClass('fade')

              if (!that.$element.parent().length) {
                that.$element.appendTo(that.$body) // don't move modals dom position
              }

              that.$element
                .show()
                .scrollTop(0)

              if (transition) {
                that.$element[0].offsetWidth // force reflow
              }

              that.$element
                .addClass('in')
                .attr('aria-hidden', false)

              that.enforceFocus()

              var e = $.Event('shown.bs.modal', { relatedTarget: _relatedTarget })

              transition ?
                that.$element.find('.modal-dialog') // wait for modal to slide in
                  .one('bsTransitionEnd', function () {
                    that.$element.trigger('focus').trigger(e)
                  })
                  .emulateTransitionEnd(300) :
                that.$element.trigger('focus').trigger(e)
            })
          }

          Modal.prototype.hide = function (e) {
            if (e) e.preventDefault()

            e = $.Event('hide.bs.modal')

            this.$element.trigger(e)

            if (!this.isShown || e.isDefaultPrevented()) return

            this.isShown = false

            this.$body.removeClass('modal-open')

            this.resetScrollbar()
            this.escape()

            $(document).off('focusin.bs.modal')

            this.$element
              .removeClass('in')
              .attr('aria-hidden', true)
              .off('click.dismiss.bs.modal')

            $.support.transition && this.$element.hasClass('fade') ?
              this.$element
                .one('bsTransitionEnd', $.proxy(this.hideModal, this))
                .emulateTransitionEnd(300) :
              this.hideModal()
          }

          Modal.prototype.enforceFocus = function () {
            $(document)
              .off('focusin.bs.modal') // guard against infinite focus loop
              .on('focusin.bs.modal', $.proxy(function (e) {
                if (this.$element[0] !== e.target && !this.$element.has(e.target).length) {
                  this.$element.trigger('focus')
                }
              }, this))
          }

          Modal.prototype.escape = function () {
            if (this.isShown && this.options.keyboard) {
              this.$element.on('keyup.dismiss.bs.modal', $.proxy(function (e) {
                e.which == 27 && this.hide()
              }, this))
            } else if (!this.isShown) {
              this.$element.off('keyup.dismiss.bs.modal')
            }
          }

          Modal.prototype.hideModal = function () {
            var that = this
            this.$element.hide()
            this.backdrop(function () {
              that.$element.trigger('hidden.bs.modal')
            })
          }

          Modal.prototype.removeBackdrop = function () {
            this.$backdrop && this.$backdrop.remove()
            this.$backdrop = null
          }

          Modal.prototype.backdrop = function (callback) {
            var that = this
            var animate = this.$element.hasClass('fade') ? 'fade' : ''

            if (this.isShown && this.options.backdrop) {
              var doAnimate = $.support.transition && animate

              this.$backdrop = $('<div class="modal-backdrop ' + animate + '" />')
                .appendTo(this.$body)

              this.$element.on('click.dismiss.bs.modal', $.proxy(function (e) {
                if (e.target !== e.currentTarget) return
                this.options.backdrop == 'static'
                  ? this.$element[0].focus.call(this.$element[0])
                  : this.hide.call(this)
              }, this))

              if (doAnimate) this.$backdrop[0].offsetWidth // force reflow

              this.$backdrop.addClass('in')

              if (!callback) return

              doAnimate ?
                this.$backdrop
                  .one('bsTransitionEnd', callback)
                  .emulateTransitionEnd(150) :
                callback()

            } else if (!this.isShown && this.$backdrop) {
              this.$backdrop.removeClass('in')

              var callbackRemove = function () {
                that.removeBackdrop()
                callback && callback()
              }
              $.support.transition && this.$element.hasClass('fade') ?
                this.$backdrop
                  .one('bsTransitionEnd', callbackRemove)
                  .emulateTransitionEnd(150) :
                callbackRemove()

            } else if (callback) {
              callback()
            }
          }

          Modal.prototype.checkScrollbar = function () {
            if (document.body.clientWidth >= window.innerWidth) return
            this.scrollbarWidth = this.scrollbarWidth || this.measureScrollbar()
          }

          Modal.prototype.setScrollbar = function () {
            var bodyPad = parseInt((this.$body.css('padding-right') || 0), 10)
            if (this.scrollbarWidth) this.$body.css('padding-right', bodyPad + this.scrollbarWidth)
          }

          Modal.prototype.resetScrollbar = function () {
            this.$body.css('padding-right', '')
          }

          Modal.prototype.measureScrollbar = function () { // thx walsh
            var scrollDiv = document.createElement('div')
            scrollDiv.className = 'modal-scrollbar-measure'
            this.$body.append(scrollDiv)
            var scrollbarWidth = scrollDiv.offsetWidth - scrollDiv.clientWidth
            this.$body[0].removeChild(scrollDiv)
            return scrollbarWidth
          }


          // MODAL PLUGIN DEFINITION
          // =======================

          function Plugin(option, _relatedTarget) {
            return this.each(function () {
              var $this   = $(this)
              var data    = $this.data('bs.modal')
              var options = $.extend({}, Modal.DEFAULTS, $this.data(), typeof option == 'object' && option)

              if (!data) $this.data('bs.modal', (data = new Modal(this, options)))
              if (typeof option == 'string') data[option](_relatedTarget)
              else if (options.show) data.show(_relatedTarget)
            })
          }

          var old = $.fn.modal

          $.fn.modal             = Plugin
          $.fn.modal.Constructor = Modal


          // MODAL NO CONFLICT
          // =================

          $.fn.modal.noConflict = function () {
            $.fn.modal = old
            return this
          }


          // MODAL DATA-API
          // ==============

          $(document).on('click.bs.modal.data-api', '[data-toggle="modal"]', function (e) {
            var $this   = $(this)
            var href    = $this.attr('href')
            var $target = $($this.attr('data-target') || (href && href.replace(/.*(?=#[^\s]+$)/, ''))) // strip for ie7
            var option  = $target.data('bs.modal') ? 'toggle' : $.extend({ remote: !/#/.test(href) && href }, $target.data(), $this.data())

            if ($this.is('a')) e.preventDefault()

            $target.one('show.bs.modal', function (showEvent) {
              if (showEvent.isDefaultPrevented()) return // only register focus restorer if modal will actually get shown
              $target.one('hidden.bs.modal', function () {
                $this.is(':visible') && $this.trigger('focus')
              })
            })
            Plugin.call($target, option, this)
          })

        }(jQuery);


    //include "plugins/PxLoader.js"
    //include "plugins/PxLoaderImage.js"
    /*!
     * Fresco - A Beautiful Responsive Lightbox - v2.2.4
     * (c) 2012-2018 Nick Stakenburg
     *
     * http://www.frescojs.com
     *
     * License: http://www.frescojs.com/license
     */
    !function(a,b){"function"==typeof define&&define.amd?define(["jquery"],b):"object"==typeof module&&module.exports?module.exports=b(require("jquery")):a.Fresco=b(jQuery)}(this,function($){function baseToString(a){return"string"==typeof a?a:null==a?"":a+""}function Timers(){return this.initialize.apply(this,_slice.call(arguments))}function getURIData(a){var b={type:"image"};return $.each(Types,function(c,d){var e=d.data(a);e&&(b=e,b.type=c,b.url=a)}),b}function detectExtension(a){var b=(a||"").replace(/\?.*/g,"").match(/\.([^.]{3,4})$/);return b?b[1].toLowerCase():null}function View(){this.initialize.apply(this,_slice.call(arguments))}function Thumbnail(){this.initialize.apply(this,_slice.call(arguments))}var Fresco={};$.extend(Fresco,{version:"2.2.4"}),Fresco.Skins={fresco:{}};var Bounds={viewport:function(){var a={width:$(window).width()};if(Browser.MobileSafari||Browser.Android&&Browser.Gecko){var b=document.documentElement.clientWidth/window.innerWidth;a.height=window.innerHeight*b}else a.height=$(window).height();return a}},Browser=function(a){function b(b){var c=new RegExp(b+"([\\d.]+)").exec(a);return c?parseFloat(c[1]):!0}return{IE:!(!window.attachEvent||-1!==a.indexOf("Opera"))&&b("MSIE "),Opera:a.indexOf("Opera")>-1&&(!!window.opera&&opera.version&&parseFloat(opera.version())||7.55),WebKit:a.indexOf("AppleWebKit/")>-1&&b("AppleWebKit/"),Gecko:a.indexOf("Gecko")>-1&&-1===a.indexOf("KHTML")&&b("rv:"),MobileSafari:!!a.match(/Apple.*Mobile.*Safari/),Chrome:a.indexOf("Chrome")>-1&&b("Chrome/"),ChromeMobile:a.indexOf("CrMo")>-1&&b("CrMo/"),Android:a.indexOf("Android")>-1&&b("Android "),IEMobile:a.indexOf("IEMobile")>-1&&b("IEMobile/")}}(navigator.userAgent),_slice=Array.prototype.slice,_={isElement:function(a){return a&&1==a.nodeType},String:{capitalize:function(a){return a=baseToString(a),a&&a.charAt(0).toUpperCase()+a.slice(1)}}};!function(){function a(a){var b;if(a.originalEvent.wheelDelta?b=a.originalEvent.wheelDelta/120:a.originalEvent.detail&&(b=-a.originalEvent.detail/3),b){var c=$.Event("fresco:mousewheel");$(a.target).trigger(c,b),c.isPropagationStopped()&&a.stopPropagation(),c.isDefaultPrevented()&&a.preventDefault()}}$(document.documentElement).on("mousewheel DOMMouseScroll",a)}();var Fit={within:function(a,b){for(var c=$.extend({height:!0,width:!0},arguments[2]||{}),d=$.extend({},b),e=1,f=5,g={width:c.width,height:c.height};f>0&&(g.width&&d.width>a.width||g.height&&d.height>a.height);){var h=1,i=1;g.width&&d.width>a.width&&(h=a.width/d.width),g.height&&d.height>a.height&&(i=a.height/d.height);var e=Math.min(h,i);d={width:b.width*e,height:b.height*e},f--}return d.width=Math.max(d.width,0),d.height=Math.max(d.height,0),d}};$.extend($.easing,{frescoEaseInCubic:function(a,b,c,d,e){return d*(b/=e)*b*b+c},frescoEaseInSine:function(a,b,c,d,e){return-d*Math.cos(b/e*(Math.PI/2))+d+c},frescoEaseOutSine:function(a,b,c,d,e){return d*Math.sin(b/e*(Math.PI/2))+c}});var Support=function(){function a(a){return c(a,"prefix")}function b(a,b){for(var c in a)if(void 0!==d.style[a[c]])return"prefix"==b?a[c]:!0;return!1}function c(a,c){var d=a.charAt(0).toUpperCase()+a.substr(1),f=(a+" "+e.join(d+" ")+d).split(" ");return b(f,c)}var d=document.createElement("div"),e="Webkit Moz O ms Khtml".split(" ");return{canvas:function(){var a=document.createElement("canvas");return!(!a.getContext||!a.getContext("2d"))}(),css:{animation:c("animation"),transform:c("transform"),prefixed:a},svg:!!document.createElementNS&&!!document.createElementNS("http://www.w3.org/2000/svg","svg").createSVGRect,touch:function(){try{return!!("ontouchstart"in window||window.DocumentTouch&&document instanceof DocumentTouch)}catch(a){return!1}}()}}();Support.detectMobileTouch=function(){Support.mobileTouch=Support.touch&&(Browser.MobileSafari||Browser.Android||Browser.IEMobile||Browser.ChromeMobile||!/^(Win|Mac|Linux)/.test(navigator.platform))},Support.detectMobileTouch();var ImageReady=function(){return this.initialize.apply(this,Array.prototype.slice.call(arguments))};$.extend(ImageReady.prototype,{supports:{naturalWidth:function(){return"naturalWidth"in new Image}()},initialize:function(a,b,c){return this.img=$(a)[0],this.successCallback=b,this.errorCallback=c,this.isLoaded=!1,this.options=$.extend({method:"naturalWidth",pollFallbackAfter:1e3},arguments[3]||{}),this.supports.naturalWidth&&"onload"!=this.options.method?this.img.complete&&"undefined"!=$.type(this.img.naturalWidth)?void setTimeout($.proxy(function(){this.img.naturalWidth>0?this.success():this.error()},this)):($(this.img).bind("error",$.proxy(function(){setTimeout($.proxy(function(){this.error()},this))},this)),this.intervals=[[1e3,10],[2e3,50],[4e3,100],[2e4,500]],this._ipos=0,this._time=0,this._delay=this.intervals[this._ipos][1],void this.poll()):void setTimeout($.proxy(this.fallback,this))},poll:function(){this._polling=setTimeout($.proxy(function(){if(this.img.naturalWidth>0)return void this.success();if(this._time+=this._delay,this.options.pollFallbackAfter&&this._time>=this.options.pollFallbackAfter&&!this._usedPollFallback&&(this._usedPollFallback=!0,this.fallback()),this._time>this.intervals[this._ipos][0]){if(!this.intervals[this._ipos+1])return void this.error();this._ipos++,this._delay=this.intervals[this._ipos][1]}this.poll()},this),this._delay)},fallback:function(){var a=new Image;this._fallbackImg=a,a.onload=$.proxy(function(){a.onload=function(){},this.supports.naturalWidth||(this.img.naturalWidth=a.width,this.img.naturalHeight=a.height),this.success()},this),a.onerror=$.proxy(this.error,this),a.src=this.img.src},abort:function(){this._fallbackImg&&(this._fallbackImg.onload=function(){}),this._polling&&(clearTimeout(this._polling),this._polling=null)},success:function(){this._calledSuccess||(this._calledSuccess=!0,this.isLoaded=!0,this.successCallback(this))},error:function(){this._calledError||(this._calledError=!0,this.abort(),this.errorCallback&&this.errorCallback(this))}}),$.extend(Timers.prototype,{initialize:function(){this._timers={}},set:function(a,b,c){this._timers[a]=setTimeout(b,c)},get:function(a){return this._timers[a]},clear:function(a){a?this._timers[a]&&(clearTimeout(this._timers[a]),delete this._timers[a]):this.clearAll()},clearAll:function(){$.each(this._timers,function(a,b){clearTimeout(b)}),this._timers={}}});var Type={isVideo:function(a){return/^(youtube|vimeo)$/.test(a)}},Types={image:{extensions:"bmp gif jpeg jpg png webp",detect:function(a){return $.inArray(detectExtension(a),this.extensions.split(" "))>-1},data:function(a){return this.detect()?{extension:detectExtension(a)}:!1}},vimeo:{detect:function(a){var b=/(vimeo\.com)\/([a-zA-Z0-9-_]+)(?:\S+)?$/i.exec(a);return b&&b[2]?b[2]:!1},data:function(a){var b=this.detect(a);return b?{id:b}:!1}},youtube:{detect:function(a){var b=/(youtube\.com|youtu\.be)\/watch\?(?=.*vi?=([a-zA-Z0-9-_]+))(?:\S+)?$/.exec(a);return b&&b[2]?b[2]:(b=/(youtube\.com|youtu\.be)\/(vi?\/|u\/|embed\/)?([a-zA-Z0-9-_]+)(?:\S+)?$/i.exec(a),b&&b[3]?b[3]:!1)},data:function(a){var b=this.detect(a);return b?{id:b}:!1}}},VimeoThumbnail=function(){var a=function(){return this.initialize.apply(this,_slice.call(arguments))};$.extend(a.prototype,{initialize:function(a,b,c){this.url=a,this.successCallback=b,this.errorCallback=c,this.load()},load:function(){var a=b.get(this.url);if(a)return this.successCallback(a.data.url);var c="http"+(window.location&&"https:"==window.location.protocol?"s":"")+":",d=getURIData(this.url).id;this._xhr=$.getJSON(c+"//vimeo.com/api/oembed.json?url="+c+"//vimeo.com/"+d+"&callback=?",$.proxy(function(a){if(a&&a.thumbnail_url){var a={url:a.thumbnail_url};b.set(this.url,a),this.successCallback(a.url)}else this.errorCallback()},this))},abort:function(){this._xhr&&(this._xhr.abort(),this._xhr=null)}});var b={cache:[],get:function(a){for(var b=null,c=0;c<this.cache.length;c++)this.cache[c]&&this.cache[c].url==a&&(b=this.cache[c]);return b},set:function(a,b){this.remove(a),this.cache.push({url:a,data:b})},remove:function(a){for(var b=0;b<this.cache.length;b++)this.cache[b]&&this.cache[b].url==a&&delete this.cache[b]}};return a}(),VimeoReady=function(){var a=function(){return this.initialize.apply(this,_slice.call(arguments))};$.extend(a.prototype,{initialize:function(a,b){this.url=a,this.callback=b,this.load()},load:function(){var a=b.get(this.url);if(a)return this.callback(a.data);var c="http"+(window.location&&"https:"==window.location.protocol?"s":"")+":",d=getURIData(this.url).id;this._xhr=$.getJSON(c+"//vimeo.com/api/oembed.json?url="+c+"//vimeo.com/"+d+"&maxwidth=9999999&maxheight=9999999&callback=?",$.proxy(function(a){var c={dimensions:{width:a.width,height:a.height}};b.set(this.url,c),this.callback&&this.callback(c)},this))},abort:function(){this._xhr&&(this._xhr.abort(),this._xhr=null)}});var b={cache:[],get:function(a){for(var b=null,c=0;c<this.cache.length;c++)this.cache[c]&&this.cache[c].url==a&&(b=this.cache[c]);return b},set:function(a,b){this.remove(a),this.cache.push({url:a,data:b})},remove:function(a){for(var b=0;b<this.cache.length;b++)this.cache[b]&&this.cache[b].url==a&&delete this.cache[b]}};return a}(),Options={defaults:{effects:{content:{show:0,hide:0},spinner:{show:150,hide:150},window:{show:440,hide:300},thumbnail:{show:300,delay:150},thumbnails:{slide:0}},keyboard:{left:!0,right:!0,esc:!0},loadedMethod:"naturalWidth",loop:!1,onClick:"previous-next",overflow:!1,overlay:{close:!0},preload:[1,2],position:!0,skin:"fresco",spinner:!0,spinnerDelay:300,sync:!0,thumbnails:"horizontal",ui:"outside",uiDelay:3e3,vimeo:{autoplay:1,api:1,title:1,byline:1,portrait:0,loop:0},youtube:{autoplay:1,controls:1,enablejsapi:1,hd:1,iv_load_policy:3,loop:0,modestbranding:1,rel:0,vq:"hd1080"},initialTypeOptions:{image:{},vimeo:{width:1280},youtube:{width:1280,height:720}}},create:function(a,b,c){a=a||{},c=c||{},a.skin=a.skin||this.defaults.skin;var d=a.skin?$.extend({},Fresco.Skins[a.skin]||Fresco.Skins[this.defaults.skin]):{},e=$.extend(!0,{},this.defaults,d);e.initialTypeOptions&&(b&&e.initialTypeOptions[b]&&(e=$.extend(!0,{},e.initialTypeOptions[b],e)),delete e.initialTypeOptions);var f=$.extend(!0,{},e,a);if(Support.mobileTouch&&"inside"==f.ui&&(f.ui="outside"),(!f.effects||Browser.IE&&Browser.IE<9)&&(f.effects={},$.each(this.defaults.effects,function(a,b){$.each(f.effects[a]=$.extend({},b),function(b){f.effects[a][b]=0})}),f.spinner=!1),f.keyboard&&("boolean"==$.type(f.keyboard)&&(f.keyboard={},$.each(this.defaults.keyboard,function(a,b){f.keyboard[a]=!0})),("vimeo"==b||"youtube"==b)&&$.extend(f.keyboard,{left:!1,right:!1})),!f.overflow||Support.mobileTouch?f.overflow={x:!1,y:!1}:"boolean"==$.type(f.overflow)&&(f.overflow={x:!1,y:!0}),("vimeo"==b||"youtube"==b)&&(f.overlap=!1),(Browser.IE&&Browser.IE<9||Support.mobileTouch)&&(f.thumbnail=!1,f.thumbnails=!1),"youtube"!=b&&(f.width&&!f.maxWidth&&(f.maxWidth=f.width),f.height&&!f.maxHeight&&(f.maxHeight=f.height)),!f.thumbnail&&"boolean"!=$.type(f.thumbnail)){var g=!1;switch(b){case"youtube":var h="http"+(window.location&&"https:"==window.location.protocol?"s":"")+":";g=h+"//img.youtube.com/vi/"+c.id+"/0.jpg";break;case"image":case"vimeo":g=!0}f.thumbnail=g}return f}},Overlay={initialize:function(){this.build(),this.visible=!1},build:function(){this.element=$("<div>").addClass("fr-overlay").hide().append($("<div>").addClass("fr-overlay-background")),this.element.on("click",$.proxy(function(){var a=Pages.page;a&&a.view&&a.view.options.overlay&&!a.view.options.overlay.close||Window.hide()},this)),Support.mobileTouch&&this.element.addClass("fr-mobile-touch"),this.element.on("fresco:mousewheel",function(a){a.preventDefault()})},setSkin:function(a){this.skin&&this.element.removeClass("fr-overlay-skin-"+this.skin),this.element.addClass("fr-overlay-skin-"+a),this.skin=a},attach:function(){$(document.body).append(this.element)},detach:function(){this.element.detach()},show:function(a,b){if(this.visible)return void(a&&a());this.visible=!0,this.attach(),this.max();var c=Pages.page&&Pages.page.view.options.effects.window.show||0,d=("number"==$.type(b)?b:c)||0;this.element.stop(!0).fadeTo(d,1,a)},hide:function(a,b){if(!this.visible)return void(a&&a());var c=Pages.page&&Pages.page.view.options.effects.window.hide||0,d=("number"==$.type(b)?b:c)||0;this.element.stop(!0).fadeOut(d||0,$.proxy(function(){this.detach(),this.visible=!1,a&&a()},this))},getScrollDimensions:function(){var a={};return $.each(["width","height"],function(b,c){var d=c.substr(0,1).toUpperCase()+c.substr(1),e=document.documentElement;a[c]=(Browser.IE?Math.max(e["offset"+d],e["scroll"+d]):Browser.WebKit?document.body["scroll"+d]:e["scroll"+d])||0}),a},max:function(){var a;if(Browser.MobileSafari&&Browser.WebKit&&Browser.WebKit<533.18&&(a=this.getScrollDimensions(),this.element.css(a)),Browser.IE&&Browser.IE<9){var b=Bounds.viewport();this.element.css({height:b.height,width:b.width})}Support.mobileTouch&&!a&&this.element.css({height:this.getScrollDimensions().height})}},Window={initialize:function(){this.queues=[],this.queues.hide=$({}),this.pages=[],this._tracking=[],this._first=!0,this.timers=new Timers,this.build(),this.setSkin(Options.defaults.skin)},build:function(){if(this.element=$("<div>").addClass("fr-window fr-measured").hide().append(this._box=$("<div>").addClass("fr-box").append(this._pages=$("<div>").addClass("fr-pages"))).append(this._thumbnails=$("<div>").addClass("fr-thumbnails")),Overlay.initialize(),Pages.initialize(this._pages),Thumbnails.initialize(this._thumbnails),Spinner.initialize(),UI.initialize(),this.element.addClass("fr"+(Support.mobileTouch?"":"-no")+"-mobile-touch"),this.element.addClass("fr"+(Support.svg?"":"-no")+"-svg"),Browser.IE)for(var a=7;9>=a;a++)Browser.IE<a&&this.element.addClass("fr-ltIE"+a);this.element.on("fresco:mousewheel",function(a){a.preventDefault()})},attach:function(){this._attached||($(document.body).append(this.element),this._attached=!0)},detach:function(){this._attached&&(this.element.detach(),this._attached=!1)},setSkin:function(a){this._skin&&this.element.removeClass("fr-window-skin-"+this._skin),this.element.addClass("fr-window-skin-"+a),Overlay.setSkin(a),this._skin=a},setShowingType:function(a){this._showingType!=a&&(this._showingType&&(this.element.removeClass("fr-showing-type-"+this._showingType),Type.isVideo(this._showingType)&&this.element.removeClass("fr-showing-type-video")),this.element.addClass("fr-showing-type-"+a),Type.isVideo(a)&&this.element.addClass("fr-showing-type-video"),this._showingType=a)},startObservingResize:function(){this._onWindowResizeHandler||$(window).on("resize orientationchange",this._onWindowResizeHandler=$.proxy(this._onWindowResize,this))},stopObservingResize:function(){this._onWindowResizeHandler&&($(window).off("resize orientationchange",this._onWindowResizeHandler),this._onWindowResizeHandler=null)},_onScroll:function(){Support.mobileTouch&&this.timers.set("scroll",$.proxy(this.adjustToScroll,this),0)},_onWindowResize:function(){var a;(a=Pages.page)&&(Thumbnails.fitToViewport(),this.updateBoxDimensions(),a.fitToBox(),UI.update(),UI.adjustPrevNext(null,0),Spinner.center(),Overlay.max(),UI._onWindowResize(),this._onScroll())},adjustToScroll:function(){Support.mobileTouch&&this.element.css({top:$(window).scrollTop()})},getBoxDimensions:function(){return this._boxDimensions},updateBoxDimensions:function(){var a;if(a=Pages.page){var b=Bounds.viewport(),c=Thumbnails.getDimensions(),d="horizontal"==Thumbnails._orientation;this._boxDimensions={width:d?b.width:b.width-c.width,height:d?b.height-c.height:b.height},this._boxPosition={top:0,left:d?0:c.width},this._box.css($.extend({},this._boxDimensions,this._boxPosition))}},show:function(a,b){if(this.visible)return void(a&&a());this.visible=!0,this.opening=!0,this.attach(),this.timers.clear("show-window"),this.timers.clear("hide-overlay"),this.adjustToScroll();var c=("number"==$.type(b)?b:Pages.page&&Pages.page.view.options.effects.window.show)||0,d=2;Overlay[Pages.page&&Pages.page.view.options.overlay?"show":"hide"](function(){a&&--d<1&&a()},c),this.timers.set("show-window",$.proxy(function(){this._show($.proxy(function(){this.opening=!1,a&&--d<1&&a()},this),c)},this),c>1?Math.min(.5*c,50):1)},_show:function(a,b){var c=("number"==$.type(b)?b:Pages.page&&Pages.page.view.options.effects.window.show)||0;this.element.stop(!0).fadeTo(c,1,a)},hide:function(a){if(this.view){var b=this.queues.hide;b.queue([]),this.timers.clear("show-window"),this.timers.clear("hide-overlay");var c=Pages.page?Pages.page.view.options.effects.window.hide:0;b.queue($.proxy(function(a){Pages.stop(),Spinner.hide(),a()},this)),b.queue($.proxy(function(a){UI.disable(),UI.hide(null,c),Keyboard.disable(),a()},this)),b.queue($.proxy(function(a){var b=2;this._hide(function(){--b<1&&a()},c),this.timers.set("hide-overlay",$.proxy(function(){Overlay.hide(function(){--b<1&&a()},c)},this),c>1?Math.min(.5*c,150):1),this._first=!0},this)),b.queue($.proxy(function(a){this._reset(),this.stopObservingResize(),Pages.removeAll(),Thumbnails.clear(),this.timers.clear(),this._position=-1;var b=Pages.page&&Pages.page.view.options.afterHide;"function"==$.type(b)&&b.call(Fresco),this.view=null,this.opening=!1,this.closing=!1,this.detach(),a()},this)),"function"==$.type(a)&&b.queue($.proxy(function(b){a(),b()},this))}},_hide:function(a,b){var c=("number"==$.type(b)?b:Pages.page&&Pages.page.view.options.effects.window.hide)||0;this.element.stop(!0).fadeOut(c,a)},load:function(a,b){this.views=a,this.attach(),Thumbnails.load(a),Pages.load(a),this.startObservingResize(),b&&this.setPosition(b)},setPosition:function(a,b){this._position=a,this.view=this.views[a-1],this.stopHideQueue(),this.page=Pages.show(a,$.proxy(function(){b&&b()},this))},stopHideQueue:function(){this.queues.hide.queue([])},_reset:function(){this.visible=!1,UI.hide(null,0),UI.reset()},mayPrevious:function(){return this.view&&this.view.options.loop&&this.views&&this.views.length>1||1!=this._position},previous:function(a){var b=this.mayPrevious();(a||b)&&this.setPosition(this.getSurroundingIndexes().previous)},mayNext:function(){var a=this.views&&this.views.length>1;return this.view&&this.view.options.loop&&a||a&&1!=this.getSurroundingIndexes().next},next:function(a){var b=this.mayNext();(a||b)&&this.setPosition(this.getSurroundingIndexes().next)},getSurroundingIndexes:function(){if(!this.views)return{};var a=this._position,b=this.views.length,c=1>=a?b:a-1,d=a>=b?1:a+1;return{previous:c,next:d}}},Keyboard={enabled:!1,keyCode:{left:37,right:39,esc:27},enable:function(a){this.disable(),a&&($(document).on("keydown",this._onKeyDownHandler=$.proxy(this.onKeyDown,this)).on("keyup",this._onKeyUpHandler=$.proxy(this.onKeyUp,this)),this.enabled=a)},disable:function(){this.enabled=!1,this._onKeyUpHandler&&($(document).off("keyup",this._onKeyUpHandler).off("keydown",this._onKeyDownHandler),this._onKeyUpHandler=this._onKeyDownHandler=null)},onKeyDown:function(a){if(this.enabled){var b=this.getKeyByKeyCode(a.keyCode);if(b&&(!b||!this.enabled||this.enabled[b]))switch(a.preventDefault(),a.stopPropagation(),b){case"left":Window.previous();break;case"right":Window.next()}}},onKeyUp:function(a){if(this.enabled){var b=this.getKeyByKeyCode(a.keyCode);if(b&&(!b||!this.enabled||this.enabled[b]))switch(b){case"esc":Window.hide()}}},getKeyByKeyCode:function(a){for(var b in this.keyCode)if(this.keyCode[b]==a)return b;return null}},Page=function(){function a(){return this.initialize.apply(this,_slice.call(arguments))}var b=0,c={},d=$("<div>").addClass("fr-stroke fr-stroke-top fr-stroke-horizontal").append($("<div>").addClass("fr-stroke-color")).add($("<div>").addClass("fr-stroke fr-stroke-bottom fr-stroke-horizontal").append($("<div>").addClass("fr-stroke-color"))).add($("<div>").addClass("fr-stroke fr-stroke-left fr-stroke-vertical").append($("<div>").addClass("fr-stroke-color"))).add($("<div>").addClass("fr-stroke fr-stroke-right fr-stroke-vertical").append($("<div>").addClass("fr-stroke-color")));return $.extend(a.prototype,{initialize:function(a,c,d){this.view=a,this.dimensions={width:0,height:0},this.uid=b++,this._position=c,this._total=d,this._fullClick=!1,this._visible=!1,this.queues={},this.queues.showhide=$({})},create:function(){if(!this._created){Pages.element.append(this.element=$("<div>").addClass("fr-page").append(this.container=$("<div>").addClass("fr-container")).css({opacity:0}).hide());var a=this.view.options.position&&this._total>1;if(a&&this.element.addClass("fr-has-position"),(this.view.caption||a)&&(this.element.append(this.info=$("<div>").addClass("fr-info").append($("<div>").addClass("fr-info-background")).append(d.clone(!0)).append(this.infoPadder=$("<div>").addClass("fr-info-padder"))),a&&(this.element.addClass("fr-has-position"),this.infoPadder.append(this.pos=$("<div>").addClass("fr-position").append($("<span>").addClass("fr-position-text").html(this._position+" / "+this._total)))),this.view.caption&&this.infoPadder.append(this.caption=$("<div>").addClass("fr-caption").html(this.view.caption))),this.container.append(this.background=$("<div>").addClass("fr-content-background")).append(this.content=$("<div>").addClass("fr-content")),"image"==this.view.type&&(this.content.append(this.image=$("<img>").addClass("fr-content-element").attr({src:this.view.url})),this.content.append(d.clone(!0))),a&&"outside"==this.view.options.ui&&this.container.append(this.positionOutside=$("<div>").addClass("fr-position-outside").append($("<div>").addClass("fr-position-background")).append($("<span>").addClass("fr-position-text").html(this._position+" / "+this._total))),"inside"==this.view.options.ui){this.content.append(this.previousInside=$("<div>").addClass("fr-side fr-side-previous fr-toggle-ui").append($("<div>").addClass("fr-side-button").append($("<div>").addClass("fr-side-button-background")).append($("<div>").addClass("fr-side-button-icon")))).append(this.nextInside=$("<div>").addClass("fr-side fr-side-next fr-toggle-ui").append($("<div>").addClass("fr-side-button").append($("<div>").addClass("fr-side-button-background")).append($("<div>").addClass("fr-side-button-icon")))).append(this.closeInside=$("<div>").addClass("fr-close fr-toggle-ui").append($("<div>").addClass("fr-close-background")).append($("<div>").addClass("fr-close-icon"))),(this.view.caption||a&&this.view.grouped.caption)&&(this.content.append(this.infoInside=$("<div>").addClass("fr-info fr-toggle-ui").append($("<div>").addClass("fr-info-background")).append(d.clone(!0)).append(this.infoPadderInside=$("<div>").addClass("fr-info-padder"))),a&&this.infoPadderInside.append(this.posInside=$("<div>").addClass("fr-position").append($("<span>").addClass("fr-position-text").html(this._position+" / "+this._total))),this.view.caption&&this.infoPadderInside.append(this.captionInside=$("<div>").addClass("fr-caption").html(this.view.caption))),this.view.caption||!a||this.view.grouped.caption||this.content.append(this.positionInside=$("<div>").addClass("fr-position-inside fr-toggle-ui").append($("<div>").addClass("fr-position-background")).append($("<span>").addClass("fr-position-text").html(this._position+" / "+this._total)));var b=this.view.options.loop&&this._total>1||1!=this._position,c=this.view.options.loop&&this._total>1||this._position<this._total;this.previousInside[(b?"remove":"add")+"Class"]("fr-side-disabled"),this.nextInside[(c?"remove":"add")+"Class"]("fr-side-disabled")}$.each(["x","y"],$.proxy(function(a,b){this.view.options.overflow[b]&&this.element.addClass("fr-overflow-"+b)},this)),this.element.addClass("fr-type-"+this.view.type),Type.isVideo(this.view.type)&&this.element.addClass("fr-type-video"),this._total<2&&this.element.addClass("fr-no-sides"),this._created=!0}},_getSurroundingPages:function(){var a;if(!(a=this.view.options.preload))return[];for(var b=[],c=Math.max(1,this._position-a[0]),d=Math.min(this._position+a[1],this._total),e=this._position,f=e;d>=f;f++){var g=Pages.pages[f-1];g._position!=e&&b.push(g)}for(var f=e;f>=c;f--){var g=Pages.pages[f-1];g._position!=e&&b.push(g)}return b},preloadSurroundingImages:function(){var a=this._getSurroundingPages();$.each(a,$.proxy(function(a,b){b.preload()},this))},preload:function(){this.preloading||this.preloaded||"image"!=this.view.type||!this.view.options.preload||this.loaded||(this.create(),this.preloading=!0,this.preloadReady=new ImageReady(this.image[0],$.proxy(function(a){this.loaded=!0,c[this.view.url]=!0,this.preloading=!1,this.preloaded=!0,this.dimensions={width:a.img.naturalWidth,height:a.img.naturalHeight}},this),null,{method:"naturalWidth"}))},load:function(a,b){if(this.create(),this.loaded)return void(a&&a());switch(this.abort(),this.loading=!0,this.view.options.spinner&&(this._spinnerDelay=setTimeout($.proxy(function(){Spinner.show()},this),this.view.options.spinnerDelay||0)),this.view.type){case"image":if(this.error)return void(a&&a());this.imageReady=new ImageReady(this.image[0],$.proxy(function(b){this._markAsLoaded(),this.setDimensions({width:b.img.naturalWidth,height:b.img.naturalHeight}),a&&a()},this),$.proxy(function(){this._markAsLoaded(),this.image.hide(),this.content.prepend(this.error=$("<div>").addClass("fr-error fr-content-element").append($("<div>").addClass("fr-error-icon"))),this.element.addClass("fr-has-error"),this.setDimensions({width:this.error.outerWidth(),height:this.error.outerHeight()}),this.error.css({width:"100%",height:"100%"}),a&&a()},this),{method:this.view.options.loadedMethod});break;case"vimeo":this.vimeoReady=new VimeoReady(this.view.url,$.proxy(function(b){this._markAsLoaded(),this.setDimensions({width:b.dimensions.width,height:b.dimensions.height}),a&&a()},this));break;case"youtube":this._markAsLoaded(),this.setDimensions({width:this.view.options.width,height:this.view.options.height}),a&&a()}},setDimensions:function(a){if(this.dimensions=a,this.view.options.maxWidth||this.view.options.maxHeight){var b=this.view.options,c={width:b.maxWidth?b.maxWidth:this.dimensions.width,height:b.maxHeight?b.maxHeight:this.dimensions.height};this.dimensions=Fit.within(c,this.dimensions)}},_markAsLoaded:function(){this._abortSpinnerDelay(),this.loading=!1,this.loaded=!0,c[this.view.url]=!0,Spinner.hide(null,null,this._position)},isVideo:function(){return Type.isVideo(this.view.type)},insertVideo:function(a){if(this.playerIframe||!this.isVideo())return void(a&&a());var b="http"+(window.location&&"https:"==window.location.protocol?"s":"")+":",c=$.extend({},this.view.options[this.view.type]||{}),d=$.param(c),e={vimeo:b+"//player.vimeo.com/video/{id}?{queryString}",youtube:b+"//www.youtube.com/embed/{id}?{queryString}"},f=e[this.view.type].replace("{id}",this.view._data.id).replace("{queryString}",d);this.content.prepend(this.playerIframe=$("<iframe webkitAllowFullScreen mozallowfullscreen allowFullScreen>").addClass("fr-content-element").attr({src:f,height:this._contentDimensions.height,width:this._contentDimensions.width,frameborder:0})),a&&a()},raise:function(){var a=Pages.element[0].lastChild;a&&a==this.element[0]||Pages.element.append(this.element)},show:function(a){var b=this.queues.showhide;b.queue([]),b.queue($.proxy(function(a){var b=this.view.options.spinner&&!c[this.view.url];Spinner._visible&&!b&&Spinner.hide(),Pages.stopInactive(),a()},this)),b.queue($.proxy(function(a){this.updateUI(),UI.set(this._ui),a()},this)),b.queue($.proxy(function(a){Keyboard.enable(this.view.options.keyboard),a()},this)),b.queue($.proxy(function(a){Spinner.setSkin(this.view.options.skin),this.load($.proxy(function(){this.preloadSurroundingImages(),a()},this))},this)),b.queue($.proxy(function(a){this.raise(),Window.setSkin(this.view.options.skin),UI.enable(),this.fitToBox(),Window.adjustToScroll(),a()},this)),this.isVideo()&&b.queue($.proxy(function(a){this.insertVideo($.proxy(function(){a()}))},this)),this.view.options.sync||b.queue($.proxy(function(a){Pages.hideInactive(a)},this)),b.queue($.proxy(function(a){var b=3,c=this.view.options.effects.content.show;Window.setShowingType(this.view.type),Window.visible||(c=this.view.options.effects.window.show,"function"==$.type(this.view.options.onShow)&&this.view.options.onShow.call(Fresco)),this.view.options.sync&&(b++,Pages.hideInactive(function(){--b<1&&a()})),Window.show(function(){--b<1&&a()},this.view.options.effects.window.show),this._show(function(){--b<1&&a()},c),UI.adjustPrevNext(function(){--b<1&&a()},Window._first?0:c),Window._first?(UI.show(null,0),Window._first=!1):UI.show(null,0);var d=this.view.options.afterPosition;"function"==$.type(d)&&d.call(Fresco,this._position)},this)),b.queue($.proxy(function(b){this._visible=!0,a&&a(),b()},this))},_show:function(a,b){var c=Window.visible?"number"==$.type(b)?b:this.view.options.effects.content.show:0;this.element.stop(!0).show().fadeTo(c||0,1,a)},hide:function(a,b){if(!this.element)return void(a&&a());this.removeVideo(),this.abort();var c="number"==$.type(b)?b:this.view.options.effects.content.hide;this.isVideo()&&(c=0),this.element.stop(!0).fadeTo(c,0,"frescoEaseInCubic",$.proxy(function(){this.element.hide(),this._visible=!1,Pages.removeTracking(this._position),a&&a()},this))},stop:function(){var a=this.queues.showhide;a.queue([]),this.element&&this.element.stop(!0),this.abort()},removeVideo:function(){this.playerIframe&&(this.playerIframe[0].src="//about:blank",this.playerIframe.remove(),this.playerIframe=null)},remove:function(){this.stop(),this.removeVideo(),this.element&&this.element.remove(),this._track&&(Pages.removeTracking(this._position),this._track=!1),this.preloadReady&&(this.preloadReady.abort(),this.preloadReady=null,this.preloading=null,this.preloaded=null),this._visible=!1,this.removed=!0},abort:function(){this.imageReady&&(this.imageReady.abort(),this.imageReady=null),this.vimeoReady&&(this.vimeoReady.abort(),this.vimeoReady=null),this._abortSpinnerDelay(),this.loading=!1},_abortSpinnerDelay:function(){this._spinnerDelay&&(clearTimeout(this._spinnerDelay),this._spinnerDelay=null)},_getInfoHeight:function(a){var b=this.view.options.position&&this._total>1;switch(this._ui){case"fullclick":case"inside":if(!this.view.caption&&!b)return 0;break;case"outside":if(!this.view.caption)return 0}var c="inside"==this._ui?this.infoInside:this.info;"outside"==this._ui&&(a=Math.min(a,Window._boxDimensions.width));var d,e=c[0].style.width;return("inside"==this._ui||"fullclick"==this._ui)&&(e="100%"),c.css({width:a+"px"}),d=parseFloat(c.outerHeight()),c.css({width:e}),d},_whileVisible:function(a,b){var c=[],d=Window.element.add(this.element);b&&(d=d.add(b)),$.each(d,function(a,b){var d=$(b).is(":visible");d||c.push($(b).show())});var e=this.element.hasClass("fr-no-caption");this.element.removeClass("fr-no-caption");var f=this.element.hasClass("fr-has-caption");this.element.addClass("fr-has-caption"),Window.element.css({visibility:"hidden"}),a(),Window.element.css({visibility:"visible"}),e&&this.element.addClass("fr-no-caption"),f||this.element.removeClass("fr-has-caption"),$.each(c,function(a,b){b.hide()})},updateForced:function(){this.create(),this._fullClick=this.view.options.fullClick,this._noOverflow=!1,parseInt(this.element.css("min-width"))>0&&(this._fullClick=!0),parseInt(this.element.css("min-height"))>0&&(this._noOverflow=!0)},updateUI:function(a){this.updateForced();var a=this._fullClick?"fullclick":this.view.options.ui;this._ui&&this.element.removeClass("fr-ui-"+this._ui),this.element.addClass("fr-ui-"+a),this._ui=a},fitToBox:function(){if(this.content){var a=(this.element,$.extend({},Window.getBoxDimensions())),b=$.extend({},this.dimensions),c=this.container;this.updateUI();var d={left:parseInt(c.css("padding-left")),top:parseInt(c.css("padding-top"))};if("outside"==this._ui&&this._positionOutside){var e=0;this._whileVisible($.proxy(function(){this._positionOutside.is(":visible")&&(e=this._positionOutside.outerWidth(!0))},this)),e>d.left&&(d.left=e)}a.width-=2*d.left,a.height-=2*d.top;var f,g={width:!0,height:this._noOverflow?!0:!this.view.options.overflow.y},h=Fit.within(a,b,g),i=$.extend({},h),j=(this.content,0),k="inside"==this._ui,l=k?this.infoInside:this.info,m=k?this.captionInside:this.caption,n=k?this.posInside:this.pos,o=!!m;switch(this._ui){case"outside":var p,q=$.extend({},i);this.caption&&(p=this.caption,this._whileVisible($.proxy(function(){for(var b=0,c=2;c>b;){j=this._getInfoHeight(i.width);var d=a.height-i.height;j>d&&(i=Fit.within({width:i.width,height:Math.max(i.height-(j-d),0)},i,g)),b++}j=this._getInfoHeight(i.width);var e=.5;(!this.view.options.overflow.y&&j+i.height>a.height||l&&"none"==l.css("display")||e&&j>=e*i.height)&&(o=!1,j=0,i=q)},this),p)),l&&l.css({width:i.width+"px"}),f={width:i.width,height:i.height+j};break;case"inside":if(this.caption){var p=m;this._whileVisible($.proxy(function(){j=this._getInfoHeight(i.width);var a=.45;a&&j>=a*i.height&&(o=!1,j=0)},this),p)}f=i;break;case"fullclick":var r=[];m&&r.push(m),this._whileVisible($.proxy(function(){if((m||n)&&l.css({width:"100%"}),j=this._getInfoHeight(Window._boxDimensions.width),m&&j>.5*a.height)if(o=!1,n){var b=this.caption.is(":visible");this.caption.hide(),j=this._getInfoHeight(Window._boxDimensions.width),b&&this.caption.show()}else j=0;i=Fit.within({width:a.width,height:Math.max(0,a.height-j)},i,g),f=i},this),r),this.content.css({"padding-bottom":0})}m&&m[o?"show":"hide"](),this.element[(o?"remove":"add")+"Class"]("fr-no-caption"),this.element[(o?"add":"remove")+"Class"]("fr-has-caption"),this.content.css(i),this.background.css(f),this.playerIframe&&this.playerIframe.attr(i),this.overlap={y:f.height+("fullclick"==this._ui?j:0)-Window._boxDimensions.height,x:0},this._track=!this._noOverflow&&this.view.options.overflow.y&&this.overlap.y>0,this._infoHeight=j,this._padding=d,this._contentDimensions=i,this._backgroundDimensions=f,Pages[(this._track?"set":"remove")+"Tracking"](this._position),this.position()}},position:function(){if(this.content){var a=this._contentDimensions,b=this._backgroundDimensions,c={top:.5*Window._boxDimensions.height-.5*b.height,left:.5*Window._boxDimensions.width-.5*b.width},d={top:c.top+a.height,left:c.left},e=0,f="inside"==this._ui?this.infoInside:this.info;switch(this._ui){case"fullclick":c.top=.5*(Window._boxDimensions.height-this._infoHeight)-.5*b.height,d={top:Window._boxDimensions.height-this._infoHeight,left:0,bottom:"auto"},e=this._infoHeight;break;case"inside":d={top:"auto",left:0,bottom:0}}if(this.overlap.y>0){var g=Pages.getXYP();switch(c.top=0-g.y*this.overlap.y,this._ui){case"outside":case"fullclick":d.top=Window._boxDimensions.height-this._infoHeight;break;case"inside":var h=c.top+a.height-Window._boxDimensions.height,i=-1*c.top;if(d.bottom=h,this.closeInside.css({top:i}),this._total>1){var j=Window.element.is(":visible");j||Window.element.show();var k=this.previousInside.attr("style");this.previousInside.removeAttr("style");var l=parseInt(this.previousInside.css("margin-top"));this.previousInside.attr({style:k}),j||Window.element.hide();var m=this.previousInside.add(this.nextInside),n=.5*this.overlap.y;m.css({"margin-top":l+(i-n)}),this.positionInside&&this.positionInside.css({bottom:h})}}}else"inside"==this._ui&&this.element.find(".fr-info, .fr-side, .fr-close, .fr-position-inside").removeAttr("style");f&&f.css(d),this.container.css({bottom:e}),this.content.css(c),this.background.css(c)}}}),a}(),Pages={initialize:function(a){this.element=a,this.pages=[],this.uid=1,this._tracking=[]},load:function(a){this.views=a,this.removeAll(),$.each(a,$.proxy(function(a,b){this.pages.push(new Page(b,a+1,this.views.length))},this))},show:function(a,b){var c=this.pages[a-1];this.page&&this.page.uid==c.uid||(this.page=c,Thumbnails.show(a),Window.updateBoxDimensions(),c.show($.proxy(function(){b&&b()},this)))},getPositionInActivePageGroup:function(a){var b=0;return $.each(this.pages,function(c,d){d.view.element&&d.view.element==a&&(b=c+1)}),b},getLoadingCount:function(){var a=0;return $.each(this.pages,function(b,c){c.loading&&a++}),a},removeAll:function(){$.each(this.pages,function(a,b){b.remove()}),this.pages=[]},hideInactive:function(a,b){var c=[];$.each(this.pages,$.proxy(function(a,b){b.uid!=this.page.uid&&c.push(b)},this));var d=0+c.length;return 1>d?a&&a():$.each(c,function(c,e){e.hide(function(){a&&--d<1&&a()},b)}),c.length},stopInactive:function(){$.each(this.pages,$.proxy(function(a,b){b.uid!=this.page.uid&&b.stop()},this))},stop:function(){$.each(this.pages,function(a,b){b.stop()})},handleTracking:function(a){Browser.IE&&Browser.IE<9?(this.setXY({x:a.pageX,y:a.pageY}),this.updatePositions()):this._tracking_timer=setTimeout($.proxy(function(){this.setXY({x:a.pageX,y:a.pageY}),this.updatePositions()},this),30)},clearTrackingTimer:function(){this._tracking_timer&&(clearTimeout(this._tracking_timer),this._tracking_timer=null)},startTracking:function(){Support.mobileTouch||this._handleTracking||$(document.documentElement).on("mousemove",this._handleTracking=$.proxy(this.handleTracking,this))},stopTracking:function(){!Support.mobileTouch&&this._handleTracking&&($(document.documentElement).off("mousemove",this._handleTracking),this._handleTracking=null,this.clearTrackingTimer())},setTracking:function(a){this.isTracking(a)||(this._tracking.push(this.pages[a-1]),1==this._tracking.length&&this.startTracking())},clearTracking:function(){this._tracking=[]},removeTracking:function(a){this._tracking=$.grep(this._tracking,function(b){return b._position!=a}),this._tracking.length<1&&this.stopTracking()},isTracking:function(a){var b=!1;return $.each(this._tracking,function(c,d){return d._position==a?(b=!0,!1):void 0}),b},setXY:function(a){this._xy=a},getXYP:function(a){var b=Pages.page,c=$.extend({},Window._boxDimensions),a=$.extend({},this._xy);a.y-=$(window).scrollTop(),b&&("outside"==b._ui||"fullclick"==b._ui)&&b._infoHeight>0&&(c.height-=b._infoHeight),a.y-=Window._boxPosition.top;var d={x:0,y:Math.min(Math.max(a.y/c.height,0),1)},e=20,f={x:"width",y:"height"},g={};return $.each("y".split(" "),$.proxy(function(a,b){g[b]=Math.min(Math.max(e/c[f[b]],0),1),d[b]*=1+2*g[b],d[b]-=g[b],d[b]=Math.min(Math.max(d[b],0),1)},this)),this.setXYP(d),this._xyp},setXYP:function(a){this._xyp=a},updatePositions:function(){this._tracking.length<1||$.each(this._tracking,function(a,b){b.position()})}};$.extend(View.prototype,{initialize:function(object){var options=arguments[1]||{},data={};if("string"===$.type(object))object={url:object};else if(object&&1===object.nodeType){var element=$(object);object={element:element[0],url:element.attr("href"),caption:element.attr("data-fresco-caption"),group:element.attr("data-fresco-group"),extension:element.attr("data-fresco-extension"),type:element.attr("data-fresco-type"),options:element.attr("data-fresco-options")&&eval("({"+element.attr("data-fresco-options")+"})")||{}}}if(object&&(object.extension||(object.extension=detectExtension(object.url)),!object.type)){var data=getURIData(object.url);object._data=data,object.type=data.type}return object._data||(object._data=getURIData(object.url)),object&&object.options?object.options=$.extend(!0,$.extend({},options),$.extend({},object.options)):object.options=$.extend({},options),object.options=Options.create(object.options,object.type,object._data),$.extend(this,object),this}});var Spinner={supported:Support.css.transform&&Support.css.animation,initialize:function(a){this.element=$("<div>").addClass("fr-spinner").hide();for(var b=1;12>=b;b++)this.element.append($("<div>").addClass("fr-spin-"+b));this.element.on("click",$.proxy(function(){Window.hide()},this)),this.element.on("fresco:mousewheel",function(a){a.preventDefault()})},setSkin:function(a){this.supported&&(this._skin&&this.element.removeClass("fr-spinner-skin-"+this._skin),this.updateDimensions(),this.element.addClass("fr-spinner-skin-"+a),this._skin=a)},updateDimensions:function(){var a=this._attached;a||this.attach(),this._dimensions={width:this.element.outerWidth(),height:this.element.outerHeight()},a||this.detach()},attach:function(){this._attached||($(document.body).append(this.element),this._attached=!0)},detach:function(){this._attached&&(this.element.detach(),this._attached=!1)},show:function(a,b){this._visible=!0,this.attach(),this.center();var c=Pages.page&&Pages.page.view.options.effects.spinner.show||0,d=("number"==$.type(b)?b:c)||0;this.element.stop(!0).fadeTo(d,1,a)},hide:function(a,b,c){this._visible=!1;var d=Pages.page&&Pages.page.view.options.effects.spinner.hide||0,e=("number"==$.type(b)?b:d)||0;this.element.stop(!0).fadeOut(e||0,$.proxy(function(){this.detach(),a&&a()},this))},center:function(){if(this.supported){this._dimensions||this.updateDimensions();var a=Pages.page,b=0;a&&"fullclick"==a._ui&&a._whileVisible(function(){b=a._getInfoHeight(Window._boxDimensions.width)}),this.element.css({top:Window._boxPosition.top+.5*Window._boxDimensions.height-.5*this._dimensions.height-.5*b,left:Window._boxPosition.left+.5*Window._boxDimensions.width-.5*this._dimensions.width})}}},_Fresco={_disabled:!1,_fallback:!0,initialize:function(){Window.initialize(),this._disabled||this.startDelegating()},startDelegating:function(){this._delegateHandler||$(document.documentElement).on("click",".fresco[href]",this._delegateHandler=$.proxy(this.delegate,this)).on("click",this._setClickXYHandler=$.proxy(this.setClickXY,this))},stopDelegating:function(){this._delegateHandler&&($(document.documentElement).off("click",".fresco[href]",this._delegateHandler).off("click",this._setClickXYHandler),this._setClickXYHandler=null,this._delegateHandler=null)},setClickXY:function(a){Pages.setXY({x:a.pageX,y:a.pageY})},delegate:function(a){if(!this._disabled){a.stopPropagation(),a.preventDefault();var b=a.currentTarget;this.setClickXY(a),_Fresco.show(b)}},show:function(object){if(this._disabled)return void this.showFallback.apply(_Fresco,_slice.call(arguments));var options=arguments[1]||{},position=arguments[2];arguments[1]&&"number"===$.type(arguments[1])&&(position=arguments[1],options={});var views=[],object_type,isElement=_.isElement(object);switch(object_type=$.type(object)){case"string":case"object":var view=new View(object,options),_dgo="data-fresco-group-options";if(view.group){if(isElement){var elements=$('.fresco[data-fresco-group="'+$(object).attr("data-fresco-group")+'"]'),groupOptions={};elements.filter("["+_dgo+"]").each(function(i,element){$.extend(groupOptions,eval("({"+($(element).attr(_dgo)||"")+"})"))}),elements.each(function(a,b){position||b!==object||(position=a+1),views.push(new View(b,$.extend({},groupOptions,options)))})}}else{var groupOptions={};isElement&&$(object).is("["+_dgo+"]")&&($.extend(groupOptions,eval("({"+($(object).attr(_dgo)||"")+"})")),view=new View(object,$.extend({},groupOptions,options))),views.push(view)}break;case"array":$.each(object,function(a,b){var c=new View(b,options);views.push(c)})}var groupExtend={grouped:{caption:!1}},firstUI=views[0].options.ui;$.each(views,function(a,b){b.caption&&(groupExtend.grouped.caption=!0),a>0&&b.options.ui!=firstUI&&(b.options.ui=firstUI)}),$.each(views,function(a,b){b=$.extend(b,groupExtend)}),(!position||1>position)&&(position=1),position>views.length&&(position=views.length);var positionInAPG;isElement&&(positionInAPG=Pages.getPositionInActivePageGroup(object))?Window.setPosition(positionInAPG):Window.load(views,position)},showFallback:function(){function a(b){var c,d=$.type(b);if("string"==d)c=b;else if("array"==d&&b[0])c=a(b[0]);else if(_.isElement(b)&&$(b).attr("href"))var c=$(b).attr("href");else c=b.url?b.url:!1;return c}return function(b){if(this._fallback){var c=a(b);c&&(window.location.href=c)}}}()};$.extend(Fresco,{show:function(a){return _Fresco.show.apply(_Fresco,_slice.call(arguments)),this},hide:function(){return Window.hide(),this},disable:function(){return _Fresco.stopDelegating(),_Fresco._disabled=!0,this},enable:function(){return _Fresco._disabled=!1,_Fresco.startDelegating(),this},fallback:function(a){return _Fresco._fallback=a,this},setDefaultSkin:function(a){return Options.defaults.skin=a,this}}),(Browser.IE&&Browser.IE<7||"number"==$.type(Browser.Android)&&Browser.Android<3||Browser.MobileSafari&&"number"==$.type(Browser.WebKit)&&Browser.WebKit<533.18)&&(_Fresco.show=_Fresco.showFallback);var Thumbnails={initialize:function(a){this.element=a,this._thumbnails=[],this._orientation="vertical",this._vars={thumbnail:{},thumbnailFrame:{},thumbnails:{}},this.build(),this.startObserving()},build:function(){this.element.append(this.wrapper=$("<div>").addClass("fr-thumbnails-wrapper").append(this._slider=$("<div>").addClass("fr-thumbnails-slider").append(this._previous=$("<div>").addClass("fr-thumbnails-side fr-thumbnails-side-previous").append(this._previous_button=$("<div>").addClass("fr-thumbnails-side-button").append($("<div>").addClass("fr-thumbnails-side-button-background")).append($("<div>").addClass("fr-thumbnails-side-button-icon")))).append(this._thumbs=$("<div>").addClass("fr-thumbnails-thumbs").append(this._slide=$("<div>").addClass("fr-thumbnails-slide"))).append(this._next=$("<div>").addClass("fr-thumbnails-side fr-thumbnails-side-next").append(this._next_button=$("<div>").addClass("fr-thumbnails-side-button").append($("<div>").addClass("fr-thumbnails-side-button-background")).append($("<div>").addClass("fr-thumbnails-side-button-icon"))))))},startObserving:function(){this._slider.delegate(".fr-thumbnail","click",$.proxy(function(a){a.stopPropagation();var b=$(a.target).closest(".fr-thumbnail")[0],c=b&&$(b).data("fr-position");c&&(this.setActive(c),Window.setPosition(c))},this)),this._slider.bind("click",function(a){a.stopPropagation()}),this._previous.bind("click",$.proxy(this.previousPage,this)),this._next.bind("click",$.proxy(this.nextPage,this))},load:function(a){this.clear();var b="horizontal",c=!1;$.each(a,$.proxy(function(a,d){"vertical"==d.options.thumbnails&&(b="vertical"),d.options.thumbnails||(c=!0)},this)),this.setOrientation(b),this._disabledGroup=c,$.each(a,$.proxy(function(a,b){this._thumbnails.push(new Thumbnail(b,a+1))},this)),this.fitToViewport()},clear:function(){$.each(this._thumbnails,function(a,b){b.remove()}),this._thumbnails=[],this._position=-1,this._page=-1},setOrientation:function(a){this._orientation&&Window.element.removeClass("fr-thumbnails-"+this._orientation),Window.element.addClass("fr-thumbnails-"+a),this._orientation=a},disable:function(){Window.element.removeClass("fr-thumbnails-enabled").addClass("fr-thumbnails-disabled"),this._disabled=!0},enable:function(){Window.element.removeClass("fr-thumbnails-disabled").addClass("fr-thumbnails-enabled"),this._disabled=!1},enabled:function(){return!this._disabled},disabled:function(){return this._disabled},updateVars:function(){var a=Window.element,b=this._vars,c=this._orientation,d="horizontal"==c,e=d?"top":"left",f=d?"left":"top",g=d?"bottom":"left",h=d?"top":"right",i=d?"width":"height",j=d?"height":"width",k={left:"right",right:"left",top:"bottom",bottom:"top"};this.element.removeClass("fr-thumbnails-measured");var l=a.is(":visible");if(l||a.show(),this.disabled()&&this.enable(),!this.element.is(":visible")||this._thumbnails.length<2||this._disabledGroup)return this.disable(),$.extend(this._vars.thumbnails,{width:0,height:0}),l||a.hide(),void this.element.addClass("fr-thumbnails-measured");this.enable();var m=this._previous,n=this._next,o=this._thumbs,p=Bounds.viewport(),q=this.element["inner"+_.String.capitalize(j)](),r=parseInt(this._thumbs.css("padding-"+e))||0,s=Math.max(q-2*r,0),t=parseInt(this._thumbs.css("padding-"+f))||0,u=(parseInt(this.element.css("margin-"+g))||0)+(parseInt(this.element.css("margin-"+h))||0);$.extend(b.thumbnails,{height:q+u,width:p[d?"width":"height"],paddingTop:r}),$.extend(b.thumbnail,{height:s,width:s}),$.extend(b.thumbnailFrame,{width:s+2*t,height:q}),b.sides={previous:{width:n["inner"+_.String.capitalize(i)](),marginLeft:parseInt(m.css("margin-"+f))||0,marginRight:parseInt(m.css("margin-"+k[f]))||0},next:{width:n["inner"+_.String.capitalize(i)](),marginLeft:parseInt(n.css("margin-"+f))||0,marginRight:parseInt(n.css("margin-"+k[f]))||0}};var v=p[i],w=b.thumbnailFrame.width,o=this._thumbnails.length;b.thumbnails.width=v,b.sides.enabled=o*w/v>1;var x=v,y=b.sides,z=y.previous,A=y.next,B=z.marginLeft+z.width+z.marginRight+A.marginLeft+A.width+A.marginRight;b.sides.enabled&&(x-=B),x=Math.floor(x/w)*w;var C=o*w;x>C&&(x=C);var D=x+(b.sides.enabled?B:0);b.ipp=x/w,this._mode="page",b.ipp<=1&&(x=v,D=v,b.sides.enabled=!1,this._mode="center"),b.pages=Math.ceil(o*w/x),b.wrapper={width:D+1,height:q},b.thumbs={width:x,height:q},b.slide={width:o*w+1,height:q},l||a.hide(),this.element.addClass("fr-thumbnails-measured")},hide:function(){this.disable(),this.thumbnails.hide(),this._visible=!1},getDimensions:function(){var a="horizontal"==this._orientation;return{width:a?this._vars.thumbnails.width:this._vars.thumbnails.height,height:a?this._vars.thumbnails.height:this._vars.thumbnails.width}},fitToViewport:function(){if(this.updateVars(),!this.disabled()){var a=$.extend({},this._vars),b="horizontal"==this._orientation;$.each(this._thumbnails,function(a,b){b.resize()}),this._previous[a.sides.enabled?"show":"hide"](),this._next[a.sides.enabled?"show":"hide"](),this._thumbs.css({width:a.thumbs[b?"width":"height"],height:a.thumbs[b?"height":"width"]}),this._slide.css({width:a.slide[b?"width":"height"],height:a.slide[b?"height":"width"]});var c={width:a.wrapper[b?"width":"height"],height:a.wrapper[b?"height":"width"]};c["margin-"+(b?"left":"top")]=Math.round(-.5*a.wrapper.width)+"px",c["margin-"+(b?"top":"left")]=0,this.wrapper.css(c),this._position&&this.moveTo(this._position,!0)}},moveToPage:function(a){if(!(1>a||a>this._vars.pages||a==this._page)){var b=this._vars.ipp*(a-1)+1;this.moveTo(b)}},previousPage:function(){this.moveToPage(this._page-1)},nextPage:function(){this.moveToPage(this._page+1)},show:function(a){var b=this._position<0;1>a&&(a=1);var c=this._thumbnails.length;a>c&&(a=c),this._position=a,this.setActive(a),("page"!=this._mode||this._page!=Math.ceil(a/this._vars.ipp))&&this.moveTo(a,b)},moveTo:function(a,b){if(this.updateVars(),!this.disabled()){var c,d="horizontal"==this._orientation,e=Bounds.viewport()[d?"width":"height"],f=.5*e,g=this._vars.thumbnailFrame.width;if("page"==this._mode){var h=Math.ceil(a/this._vars.ipp);this._page=h,c=-1*(g*(this._page-1)*this._vars.ipp);var i="fr-thumbnails-side-button-disabled";this._previous_button[(2>h?"add":"remove")+"Class"](i),this._next_button[(h>=this._vars.pages?"add":"remove")+"Class"](i)}else c=f+-1*(g*(a-1)+.5*g);var h=Pages.page,j={},k={};j[d?"top":"left"]=0,k[d?"left":"top"]=c+"px",this._slide.stop(!0).css(j).animate(k,b?0:h?h.view.options.effects.thumbnails.slide||0:0,$.proxy(function(){this.loadCurrentPage()},this))}},loadCurrentPage:function(){var a,b;if(this._position&&this._vars.thumbnailFrame.width&&!(this._thumbnails.length<1)){if("page"==this._mode){if(this._page<1)return;a=(this._page-1)*this._vars.ipp+1,b=Math.min(a-1+this._vars.ipp,this._thumbnails.length)}else{var c=("horizontal"==this._orientation,Math.ceil(this._vars.thumbnails.width/this._vars.thumbnailFrame.width));a=Math.max(Math.floor(Math.max(this._position-.5*c,0)),1),b=Math.ceil(Math.min(this._position+.5*c)),this._thumbnails.length<b&&(b=this._thumbnails.length)}for(var d=a;b>=d;d++)this._thumbnails[d-1].load()}},setActive:function(a){this._slide.find(".fr-thumbnail-active").removeClass("fr-thumbnail-active");var b=a&&this._thumbnails[a-1];b&&b.activate()},refresh:function(){this._position&&this.setPosition(this._position)}};$.extend(Thumbnail.prototype,{initialize:function(a,b){this.view=a,this._position=b,this.preBuild()},preBuild:function(){this.thumbnail=$("<div>").addClass("fr-thumbnail").data("fr-position",this._position)},build:function(){if(!this.thumbnailFrame){var a=this.view.options;Thumbnails._slide.append(this.thumbnailFrame=$("<div>").addClass("fr-thumbnail-frame").append(this.thumbnail.append(this.thumbnailWrapper=$("<div>").addClass("fr-thumbnail-wrapper")))),"image"==this.view.type&&this.thumbnail.addClass("fr-load-thumbnail").data("thumbnail",{view:this.view,src:a.thumbnail||this.view.url});var b=a.thumbnail&&a.thumbnail.icon;b&&this.thumbnail.append($("<div>").addClass("fr-thumbnail-icon fr-thumbnail-icon-"+b));var c;this.thumbnail.append(c=$("<div>").addClass("fr-thumbnail-overlay").append($("<div>").addClass("fr-thumbnail-overlay-background")).append(this.loading=$("<div>").addClass("fr-thumbnail-loading").append($("<div>").addClass("fr-thumbnail-loading-background")).append(this.spinner=$("<div>").addClass("fr-thumbnail-spinner").hide().append($("<div>").addClass("fr-thumbnail-spinner-spin")))).append($("<div>").addClass("fr-thumbnail-overlay-border"))),this.thumbnail.append($("<div>").addClass("fr-thumbnail-state")),this.resize()}},remove:function(){this.thumbnailFrame&&(this.thumbnailFrame.remove(),this.thumbnailFrame=null,this.image=null),this.ready&&(this.ready.abort(),this.ready=null),this.vimeoThumbnail&&(this.vimeoThumbnail.abort(),this.vimeoThumbnail=null),this._loading=!1,this._removed=!0,this.view=null,this._clearDelay()},load:function(){if(!(this._loaded||this._loading||this._removed)){this.thumbnailWrapper||this.build(),this._loading=!0;var a=this.view.options.thumbnail,b=a&&"boolean"==$.type(a)?this.view.url:a||this.view.url;if(this._url=b,b)if("vimeo"==this.view.type)if(b==a)this._url=b,this._load(this._url);else switch(this.view.type){case"vimeo":this.vimeoThumbnail=new VimeoThumbnail(this.view.url,$.proxy(function(a){this._url=a,this._load(a)},this),$.proxy(function(){this._error()},this))}else this._load(this._url)}},activate:function(){this.thumbnail.addClass("fr-thumbnail-active")},_load:function(a){this.thumbnailWrapper.prepend(this.image=$("<img>").addClass("fr-thumbnail-image").attr({src:a}).css({opacity:1e-4})),this.fadeInSpinner(),this.ready=new ImageReady(this.image[0],$.proxy(function(a){var b=a.img;this.thumbnailFrame&&this._loading&&(this._loaded=!0,this._loading=!1,this._dimensions={width:b.naturalWidth,height:b.naturalHeight},this.resize(),this.show())},this),$.proxy(function(){this._error()},this),{method:this.view.options.loadedMethod})},_error:function(){this._loaded=!0,this._loading=!1,this.thumbnail.addClass("fr-thumbnail-error"),this.image&&this.image.hide(),this.thumbnailWrapper.append($("<div>").addClass("fr-thumbnail-image")),this.show()},fadeInSpinner:function(){if(Spinner.supported&&this.view.options.spinner){this._clearDelay();var a=this.view.options.effects.thumbnail;this._delay=setTimeout($.proxy(function(){this.spinner.stop(!0).fadeTo(a.show||0,1)},this),this.view.options.spinnerDelay||0)}},show:function(){this._clearDelay();var a=this.view.options.effects.thumbnail;this.loading.stop(!0).delay(a.delay).fadeTo(a.show,0)},_clearDelay:function(){this._delay&&(clearTimeout(this._delay),this._delay=null)},resize:function(){if(this.thumbnailFrame){var a="horizontal"==Thumbnails._orientation;if(this.thumbnailFrame.css({width:Thumbnails._vars.thumbnailFrame[a?"width":"height"],height:Thumbnails._vars.thumbnailFrame[a?"height":"width"]}),this.thumbnailFrame.css({top:a?0:Thumbnails._vars.thumbnailFrame.width*(this._position-1),left:a?Thumbnails._vars.thumbnailFrame.width*(this._position-1):0}),this.thumbnailWrapper){var b=Thumbnails._vars.thumbnail;if(this.thumbnail.css({width:b.width,height:b.height,"margin-top":Math.round(-.5*b.height),"margin-left":Math.round(-.5*b.width),"margin-bottom":0,"margin-right":0}),this._dimensions){var c,d={width:b.width,height:b.height},e=Math.max(d.width,d.height),f=$.extend({},this._dimensions);if(f.width>d.width&&f.height>d.height){c=Fit.within(d,f);var g=1,h=1;c.width<d.width&&(g=d.width/c.width),c.height<d.height&&(h=d.height/c.height);var i=Math.max(g,h);i>1&&(c.width*=i,c.height*=i),$.each("width height".split(" "),function(a,b){c[b]=Math.round(c[b])})}else c=Fit.within(this._dimensions,f.width<d.width||f.height<d.height?{width:e,height:e}:d);var j=Math.round(.5*d.width-.5*c.width),k=Math.round(.5*d.height-.5*c.height);this.image.removeAttr("style").css($.extend({},c,{top:k,left:j}))}}}}});var UI={_modes:["fullclick","outside","inside"],_ui:!1,_validClickTargetSelector:[".fr-content-element",".fr-content",".fr-content > .fr-stroke",".fr-content > .fr-stroke .fr-stroke-color"].join(", "),initialize:function(a){$.each(this._modes,$.proxy(function(a,b){this[b].initialize()},this)),Window.element.addClass("fr-ui-inside-hidden fr-ui-fullclick-hidden")},set:function(a){this._ui&&(Window.element.removeClass("fr-window-ui-"+this._ui),Overlay.element.removeClass("fr-overlay-ui-"+this._ui)),Window.element.addClass("fr-window-ui-"+a),Overlay.element.addClass("fr-overlay-ui-"+a),this._enabled&&this._ui&&this._ui!=a&&(this[this._ui].disable(),this[a].enable(),UI[a].show()),this._ui=a},_onWindowResize:function(){Support.mobileTouch&&this.show()},enable:function(){$.each(this._modes,$.proxy(function(a,b){UI[b][b==this._ui?"enable":"disable"]()},this)),this._enabled=!0},disable:function(){$.each(this._modes,$.proxy(function(a,b){UI[b].disable()},this)),this._enabled=!1},adjustPrevNext:function(a,b){UI[this._ui].adjustPrevNext(a,b)},show:function(a,b){UI[this._ui].show(a,b)},hide:function(a,b){UI[this._ui].hide(a,b)},reset:function(){$.each(this._modes,$.proxy(function(a,b){UI[b].reset()},this))},update:function(){var a=Pages.page;a&&this.set(a._ui)}};return UI.fullclick={initialize:function(){this.build(),this._scrollLeft=-1},build:function(){Window._box.append(this._previous=$("<div>").addClass("fr-side fr-side-previous fr-side-previous-fullclick fr-toggle-ui").append($("<div>").addClass("fr-side-button").append($("<div>").addClass("fr-side-button-background")).append($("<div>").addClass("fr-side-button-icon")))).append(this._next=$("<div>").addClass("fr-side fr-side-next fr-side-next-fullclick fr-toggle-ui").append($("<div>").addClass("fr-side-button").append($("<div>").addClass("fr-side-button-background")).append($("<div>").addClass("fr-side-button-icon")))).append(this._close=$("<div>").addClass("fr-close fr-close-fullclick").append($("<div>").addClass("fr-close-background")).append($("<div>").addClass("fr-close-icon"))),Browser.IE&&Browser.IE<=7&&this._previous.add(this._next).add(this._close).hide(),this._close.on("click",$.proxy(function(a){a.preventDefault(),Window.hide()},this)),this._previous.on("click",$.proxy(function(a){Window.previous(),this._onMouseMove(a)},this)),this._next.on("click",$.proxy(function(a){Window.next(),this._onMouseMove(a)},this))},enable:function(){this.bind()},disable:function(){this.unbind()},reset:function(){Window.timers.clear("ui-fullclick"),this._x=-1,this._y=-1,this._scrollLeft=-1,this.resetPrevNext(),this._onMouseLeave()},resetPrevNext:function(){var a=this._previous.add(this._next);a.stop(!0).removeAttr("style")},bind:function(){this._onMouseUpHandler||(this.unbind(),Window._pages.on("mouseup",".fr-container",this._onMouseUpHandler=$.proxy(this._onMouseUp,this)),Support.mobileTouch||(Window.element.on("mouseenter",this._showHandler=$.proxy(this.show,this)).on("mouseleave",this._hideHandler=$.proxy(this.hide,this)),Window.element.on("mousemove",this._mousemoveHandler=$.proxy(function(a){var b=a.pageX,c=a.pageY;this._hoveringSideButton||c==this._y&&b==this._x||(this._x=b,this._y=c,this.show(),this.startTimer())},this)),Window._pages.on("mousemove",".fr-container",this._onMouseMoveHandler=$.proxy(this._onMouseMove,this)).on("mouseleave",".fr-container",this._onMouseLeaveHandler=$.proxy(this._onMouseLeave,this)).on("mouseenter",".fr-container",this._onMouseEnterHandler=$.proxy(this._onMouseEnter,this)),Window.element.on("mouseenter",".fr-side",this._onSideMouseEnterHandler=$.proxy(this._onSideMouseEnter,this)).on("mouseleave",".fr-side",this._onSideMouseLeaveHandler=$.proxy(this._onSideMouseLeave,this)),$(window).on("scroll",this._onScrollHandler=$.proxy(this._onScroll,this))))},unbind:function(){this._onMouseUpHandler&&(Window._pages.off("mouseup",".fr-container",this._onMouseUpHandler),this._onMouseUpHandler=null,this._showHandler&&(Window.element.off("mouseenter",this._showHandler).off("mouseleave",this._hideHandler).off("mousemove",this._mousemoveHandler),Window._pages.off("mousemove",".fr-container",this._onMouseMoveHandler).off("mouseleave",".fr-container",this._onMouseLeaveHandler).off("mouseenter",".fr-container",this._onMouseEnterHandler),Window.element.off("mouseenter",".fr-side",this._onSideMouseEnterHandler).off("mouseleave",".fr-side",this._onSideMouseLeaveHandler),$(window).off("scroll",this._onScrollHandler),this._showHandler=null))},adjustPrevNext:function(a,b){var c=Pages.page;if(!c)return void(a&&a());var d=Window.element.is(":visible");d||Window.element.show();var e=this._previous.attr("style");this._previous.removeAttr("style");var f=parseInt(this._previous.css("margin-top"));this._previous.attr({style:e}),d||Window.element.hide();var g=c._infoHeight||0,h=this._previous.add(this._next),i={"margin-top":f-.5*g},j="number"==$.type(b)?b:Pages.page&&Pages.page.view.options.effects.content.show||0;this.opening&&(j=0),h.stop(!0).animate(i,j,a),this._previous[(Window.mayPrevious()?"remove":"add")+"Class"]("fr-side-disabled"),this._next[(Window.mayNext()?"remove":"add")+"Class"]("fr-side-disabled"),h[(c._total<2?"add":"remove")+"Class"]("fr-side-hidden"),a&&a()},_onScroll:function(){this._scrollLeft=$(window).scrollLeft()},_onMouseMove:function(a){if(!Support.mobileTouch){var b=this._getEventSide(a),c=_.String.capitalize(b),d=b?Window["may"+c]():!1;if(b!=this._hoveringSide||d!=this._mayClickHoveringSide)switch(this._hoveringSide=b,this._mayClickHoveringSide=d,Window._box[(d?"add":"remove")+"Class"]("fr-hovering-clickable"),b){case"previous":Window._box.addClass("fr-hovering-previous").removeClass("fr-hovering-next");break;case"next":Window._box.addClass("fr-hovering-next").removeClass("fr-hovering-previous")}}},_onMouseLeave:function(a){Window._box.removeClass("fr-hovering-clickable fr-hovering-previous fr-hovering-next"),this._hoveringSide=!1},_onMouseUp:function(a){if(!(a.which>1)){if(1==Pages.pages.length)return void Window.hide();var b=this._getEventSide(a);Window[b](),this._onMouseMove(a)}},_onMouseEnter:function(a){this._onMouseMove(a)},_getEventSide:function(a){var b=(this._scrollLeft>-1?this._scrollLeft:this._scrollLeft=$(window).scrollLeft(),a.pageX-Window._boxPosition.left-this._scrollLeft),c=Window._boxDimensions.width;return.5*c>b?"previous":"next"},_onSideMouseEnter:function(a){this._hoveringSideButton=!0,this._hoveringSide=this._getEventSide(a),this._mayClickHoveringSide=Window["may"+_.String.capitalize(this._hoveringSide)](),this.clearTimer()},_onSideMouseLeave:function(a){this._hoveringSideButton=!1,this._hoveringSide=!1,this._mayClickHoveringSide=!1,this.startTimer()},show:function(a){return this._visible?(this.startTimer(),void("function"==$.type(a)&&a())):(this._visible=!0,this.startTimer(),Window.element.addClass("fr-visible-fullclick-ui").removeClass("fr-hidden-fullclick-ui"),Browser.IE&&Browser.IE<=7&&this._previous.add(this._next).add(this._close).show(),void("function"==$.type(a)&&a()))},hide:function(a){var b=Pages.page&&Pages.page.view.type;return!this._visible||b&&("youtube"==b||"vimeo"==b)?void("function"==$.type(a)&&a()):(this._visible=!1,Window.element.removeClass("fr-visible-fullclick-ui").addClass("fr-hidden-fullclick-ui"),void("function"==$.type(a)&&a()))},clearTimer:function(){Support.mobileTouch||Window.timers.clear("ui-fullclick")},startTimer:function(){Support.mobileTouch||(this.clearTimer(),Window.timers.set("ui-fullclick",$.proxy(function(){this.hide()},this),Window.view?Window.view.options.uiDelay:0))}},UI.inside={initialize:function(){},enable:function(){this.bind()},disable:function(){this.unbind()},bind:function(){this._onMouseUpHandler||(this.unbind(),Window._pages.on("mouseup",".fr-content",this._onMouseUpHandler=$.proxy(this._onMouseUp,this)),Window._pages.on("click",".fr-content .fr-close",$.proxy(function(a){a.preventDefault(),Window.hide()},this)).on("click",".fr-content .fr-side-previous",$.proxy(function(a){Window.previous(),this._onMouseMove(a)},this)).on("click",".fr-content .fr-side-next",$.proxy(function(a){Window.next(),this._onMouseMove(a)},this)),Window.element.on("click",".fr-container, .fr-thumbnails, .fr-thumbnails-wrapper",this._delegateOverlayCloseHandler=$.proxy(this._delegateOverlayClose,this)),Support.mobileTouch||(Window.element.on("mouseenter",".fr-content",this._showHandler=$.proxy(this.show,this)).on("mouseleave",".fr-content",this._hideHandler=$.proxy(this.hide,this)),Window.element.on("mousemove",".fr-content",this._mousemoveHandler=$.proxy(function(a){var b=a.pageX,c=a.pageY;this._hoveringSideButton||c==this._y&&b==this._x||(this._x=b,this._y=c,this.show(),this.startTimer())},this)),Window._pages.on("mousemove",".fr-info, .fr-close",$.proxy(function(a){a.stopPropagation(),this._onMouseLeave(a)},this)),Window._pages.on("mousemove",".fr-info",$.proxy(function(a){this.clearTimer()},this)),Window._pages.on("mousemove",".fr-content",this._onMouseMoveHandler=$.proxy(this._onMouseMove,this)).on("mouseleave",".fr-content",this._onMouseLeaveHandler=$.proxy(this._onMouseLeave,this)).on("mouseenter",".fr-content",this._onMouseEnterHandler=$.proxy(this._onMouseEnter,this)),Window.element.on("mouseenter",".fr-side",this._onSideMouseEnterHandler=$.proxy(this._onSideMouseEnter,this)).on("mouseleave",".fr-side",this._onSideMouseLeaveHandler=$.proxy(this._onSideMouseLeave,this)),$(window).on("scroll",this._onScrollHandler=$.proxy(this._onScroll,this))))},unbind:function(){this._onMouseUpHandler&&(Window._pages.off("mouseup",".fr-content",this._onMouseUpHandler),this._onMouseUpHandler=null,Window._pages.off("click",".fr-content .fr-close").off("click",".fr-content .fr-side-previous").off("click",".fr-content .fr-side-next"),Window.element.off("click",".fr-container, .fr-thumbnails, .fr-thumbnails-wrapper",this._delegateOverlayCloseHandler),this._showHandler&&(Window.element.off("mouseenter",".fr-content",this._showHandler).off("mouseleave",".fr-content",this._hideHandler).off("mousemove",".fr-content",this._mousemoveHandler),Window._pages.off("mousemove",".fr-info, .fr-close"),Window._pages.off("mousemove",".fr-info"),Window._pages.off("mousemove",".fr-content-element",this._onMouseMoveHandler).off("mouseleave",".fr-content",this._onMouseLeaveHandler).off("mouseenter",".fr-content",this._onMouseEnterHandler),Window.element.off("mouseenter",".fr-side",this._onSideMouseEnterHandler).off("mouseleave",".fr-side",this._onSideMouseLeaveHandler),$(window).off("scroll",this._onScrollHandler),this._showHandler=null))},reset:function(){Window.timers.clear("ui-fullclick"),this._x=-1,this._y=-1,this._scrollLeft=-1,this._hoveringSide=!1,this._onMouseLeave()},adjustPrevNext:function(a){a&&a()},_onScroll:function(){this._scrollLeft=$(window).scrollLeft()},_delegateOverlayClose:function(a){var b=Pages.page;b&&b.view.options.overlay&&!b.view.options.overlay.close||$(a.target).is(".fr-container, .fr-thumbnails, .fr-thumbnails-wrapper")&&(a.preventDefault(),a.stopPropagation(),Window.hide())},_onMouseMove:function(a){if(!Support.mobileTouch){var b=this._getEventSide(a),c=_.String.capitalize(b),d=b?Window["may"+c]():!1;if((1==Pages.pages.length||Pages.page&&"close"==Pages.page.view.options.onClick)&&(b=!1),b!=this._hoveringSide||d!=this._mayClickHoveringSide)if(this._hoveringSide=b,this._mayClickHoveringSide=d,b)switch(Window._box[(d?"add":"remove")+"Class"]("fr-hovering-clickable"),b){case"previous":Window._box.addClass("fr-hovering-previous").removeClass("fr-hovering-next");break;case"next":Window._box.addClass("fr-hovering-next").removeClass("fr-hovering-previous")}else Window._box.removeClass("fr-hovering-clickable fr-hovering-previous fr-hovering-next")}},_onMouseLeave:function(a){Window._box.removeClass("fr-hovering-clickable fr-hovering-previous fr-hovering-next"),this._hoveringSide=!1},_onMouseUp:function(a){if(!(a.which>1)&&$(a.target).is(UI._validClickTargetSelector)){if(1==Pages.pages.length||Pages.page&&"close"==Pages.page.view.options.onClick)return void Window.hide();var b=this._getEventSide(a);Window[b](),this._onMouseMove(a)}},_onMouseEnter:function(a){this._onMouseMove(a)},_getEventSide:function(a){var b=(this._scrollLeft>-1?this._scrollLeft:this._scrollLeft=$(window).scrollLeft(),a.pageX-Window._boxPosition.left-this._scrollLeft),c=Window._boxDimensions.width;return.5*c>b?"previous":"next"},_onSideMouseEnter:function(a){this._hoveringSideButton=!0,this._hoveringSide=this._getEventSide(a),this._mayClickHoveringSide=Window["may"+_.String.capitalize(this._hoveringSide)](),this.clearTimer()},_onSideMouseLeave:function(a){this._hoveringSideButton=!1,this._hoveringSide=!1,this._mayClickHoveringSide=!1,this.startTimer()},show:function(a){return this._visible?(this.startTimer(),void("function"==$.type(a)&&a())):(this._visible=!0,this.startTimer(),Window.element.addClass("fr-visible-inside-ui").removeClass("fr-hidden-inside-ui"),void("function"==$.type(a)&&a()))},hide:function(a){return this._visible?(this._visible=!1,Window.element.removeClass("fr-visible-inside-ui").addClass("fr-hidden-inside-ui"),void("function"==$.type(a)&&a())):void("function"==$.type(a)&&a())},clearTimer:function(){Support.mobileTouch||Window.timers.clear("ui-inside")},startTimer:function(){Support.mobileTouch||(this.clearTimer(),Window.timers.set("ui-inside",$.proxy(function(){this.hide()},this),Window.view?Window.view.options.uiDelay:0))}},UI.outside={initialize:function(){this.build(),this._scrollLeft=-1},build:function(){Window._box.append(this._previous=$("<div>").addClass("fr-side fr-side-previous fr-side-previous-outside").append($("<div>").addClass("fr-side-button").append($("<div>").addClass("fr-side-button-background")).append($("<div>").addClass("fr-side-button-icon")))).append(this._next=$("<div>").addClass("fr-side fr-side-next fr-side-next-outside").append($("<div>").addClass("fr-side-button").append($("<div>").addClass("fr-side-button-background")).append($("<div>").addClass("fr-side-button-icon")))).append(this._close=$("<div>").addClass("fr-close fr-close-outside").append($("<div>").addClass("fr-close-background")).append($("<div>").addClass("fr-close-icon"))),Browser.IE&&Browser.IE<=7&&this._previous.add(this._next).add(this._close).hide(),this._close.on("click",$.proxy(function(a){a.preventDefault(),Window.hide()},this)),this._previous.on("click",$.proxy(function(a){Window.previous(),this._onMouseMove(a)},this)),this._next.on("click",$.proxy(function(a){Window.next(),this._onMouseMove(a)},this))},enable:function(){this.bind()},disable:function(){this.unbind()},reset:function(){Window.timers.clear("ui-outside"),this._x=-1,this._y=-1,this._scrollLeft=-1,this._onMouseLeave()},bind:function(){this._onMouseUpHandler||(this.unbind(),Window.element.on("mouseup",".fr-content",this._onMouseUpHandler=$.proxy(this._onMouseUp,this)),Window.element.on("click",".fr-container, .fr-thumbnails, .fr-thumbnails-wrapper",this._delegateOverlayCloseHandler=$.proxy(this._delegateOverlayClose,this)),Support.mobileTouch||(Window._pages.on("mousemove",".fr-content",this._onMouseMoveHandler=$.proxy(this._onMouseMove,this)).on("mouseleave",".fr-content",this._onMouseLeaveHandler=$.proxy(this._onMouseLeave,this)).on("mouseenter",".fr-content",this._onMouseEnterHandler=$.proxy(this._onMouseEnter,this)),Window.element.on("mouseenter",".fr-side",this._onSideMouseEnterHandler=$.proxy(this._onSideMouseEnter,this)).on("mouseleave",".fr-side",this._onSideMouseLeaveHandler=$.proxy(this._onSideMouseLeave,this)),$(window).on("scroll",this._onScrollHandler=$.proxy(this._onScroll,this))))},unbind:function(){this._onMouseUpHandler&&(Window.element.off("mouseup",".fr-content",this._onMouseUpHandler),this._onMouseUpHandler=null,Window.element.off("click",".fr-container, .fr-thumbnails, .fr-thumbnails-wrapper",this._delegateOverlayCloseHandler),this._onMouseMoveHandler&&(Window._pages.off("mousemove",".fr-content",this._onMouseMoveHandler).off("mouseleave",".fr-content",this._onMouseLeaveHandler).off("mouseenter",".fr-content",this._onMouseEnterHandler),Window.element.off("mouseenter",".fr-side",this._onSideMouseEnterHandler).off("mouseleave",".fr-side",this._onSideMouseLeaveHandler),$(window).off("scroll",this._onScrollHandler),this._onMouseMoveHandler=null))},adjustPrevNext:function(a,b){var c=Pages.page;if(!c)return void(a&&a());var d=this._previous.add(this._next);this._previous[(Window.mayPrevious()?"remove":"add")+"Class"]("fr-side-disabled"),this._next[(Window.mayNext()?"remove":"add")+"Class"]("fr-side-disabled"),d[(c._total<2?"add":"remove")+"Class"]("fr-side-hidden"),a&&a()},_onScroll:function(){this._scrollLeft=$(window).scrollLeft()},_delegateOverlayClose:function(a){var b=Pages.page;b&&b.view.options.overlay&&!b.view.options.overlay.close||$(a.target).is(".fr-container, .fr-thumbnails, .fr-thumbnails-wrapper")&&(a.preventDefault(),a.stopPropagation(),Window.hide())},_onMouseMove:function(a){if(!Support.mobileTouch){var b=this._getEventSide(a),c=_.String.capitalize(b),d=b?Window["may"+c]():!1;if((1==Pages.pages.length||Pages.page&&"close"==Pages.page.view.options.onClick)&&(b=!1),b!=this._hoveringSide||d!=this._mayClickHoveringSide)if(this._hoveringSide=b,this._mayClickHoveringSide=d,b)switch(Window._box[(d?"add":"remove")+"Class"]("fr-hovering-clickable"),b){case"previous":Window._box.addClass("fr-hovering-previous").removeClass("fr-hovering-next");break;case"next":Window._box.addClass("fr-hovering-next").removeClass("fr-hovering-previous")}else Window._box.removeClass("fr-hovering-clickable fr-hovering-previous fr-hovering-next")}},_onMouseLeave:function(a){Window._box.removeClass("fr-hovering-clickable fr-hovering-previous fr-hovering-next"),this._hoveringSide=!1},_onMouseUp:function(a){if(!(a.which>1)&&$(a.target).is(UI._validClickTargetSelector)){if(1==Pages.pages.length||Pages.page&&"close"==Pages.page.view.options.onClick)return void Window.hide();var b=this._getEventSide(a);Window[b](),this._onMouseMove(a)}},_onMouseEnter:function(a){this._onMouseMove(a)},_getEventSide:function(a){var b=(this._scrollLeft>-1?this._scrollLeft:this._scrollLeft=$(window).scrollLeft(),a.pageX-Window._boxPosition.left-this._scrollLeft),c=Window._boxDimensions.width;return.5*c>b?"previous":"next"},show:function(){Browser.IE&&Browser.IE<=7&&this._previous.add(this._next).add(this._close).show()},hide:function(){},_onSideMouseEnter:function(a){this._hoveringSideButton=!0,this._hoveringSide=this._getEventSide(a),this._mayClickHoveringSide=Window["may"+_.String.capitalize(this._hoveringSide)]()},_onSideMouseLeave:function(a){this._hoveringSideButton=!1,this._hoveringSide=!1,this._mayClickHoveringSide=!1},clearTimer:function(){}},$(document).ready(function(a){_Fresco.initialize()}),Fresco});
    //_include "plugins/jquery.fancybox.js"
    /* global videojs, YT */
    /* jshint browser: true */

    (function() {
      /**
       * @fileoverview YouTube Media Controller - Wrapper for YouTube Media API
       */

      /**
       * YouTube Media Controller - Wrapper for YouTube Media API
       * @param {videojs.Player|Object} player
       * @param {Object=} options
       * @param {Function=} ready
       * @constructor
       */

      function addEventListener(element, event, cb) {
        if(!element.addEventListener) {
          element.attachEvent(event, cb);
        } else {
          element.addEventListener(event, cb, true);
        }
      }

      videojs.Youtube = videojs.MediaTechController.extend({
        /** @constructor */
        init: function(player, options, ready) {
          // Save this for internal usage
          this.player_ = player;

          // No event is triggering this for YouTube
          this['featuresProgressEvents'] = false;
          this['featuresTimeupdateEvents'] = false;
          // Enable rate changes
          this['featuresPlaybackRate'] = true;

          videojs.MediaTechController.call(this, player, options, ready);

          this.isIos = /(iPad|iPhone|iPod)/g.test( navigator.userAgent );
          this.isAndroid = /(Android)/g.test( navigator.userAgent );
          //used to prevent play events on IOS7 and Android > 4.2 until the user has clicked the player
          this.playVideoIsAllowed = !(this.isIos || this.isAndroid);

          // autoplay is disabled for mobile
          if (this.isIos || this.isAndroid) {
            this.player_.options()['autoplay'] = false;
          }

          // Copy the JavaScript options if they exists
          if(typeof options['source'] !== 'undefined') {
            for(var key in options['source']) {
              if(options['source'].hasOwnProperty(key)) {
                player.options()[key] = options['source'][key];
              }
            }
          }

          this.userQuality = videojs.Youtube.convertQualityName(player.options()['quality']);

          this.playerEl_ = player.el();
          this.playerEl_.className += ' vjs-youtube';

          // Create the Quality button
          this.qualityButton = document.createElement('div');
          this.qualityButton.setAttribute('class', 'vjs-quality-button vjs-menu-button vjs-control');
          this.qualityButton.setAttribute('tabindex', 0);

          var qualityContent = document.createElement('div');
          qualityContent.setAttribute('class', 'vjs-control-content');
          this.qualityButton.appendChild(qualityContent);

          this.qualityTitle = document.createElement('span');
          this.qualityTitle.setAttribute('class', 'vjs-control-text');
          qualityContent.appendChild(this.qualityTitle);

          if(player.options()['quality'] !== 'undefined') {
            setInnerText(this.qualityTitle, player.options()['quality'] || 'auto');
          }

          var qualityMenu = document.createElement('div');
          qualityMenu.setAttribute('class', 'vjs-menu');
          qualityContent.appendChild(qualityMenu);

          this.qualityMenuContent = document.createElement('ul');
          this.qualityMenuContent.setAttribute('class', 'vjs-menu-content');
          qualityMenu.appendChild(this.qualityMenuContent);

          this.id_ = this.player_.id() + '_youtube_api';

          this.el_ = videojs.Component.prototype.createEl('iframe', {
            id: this.id_,
            className: 'vjs-tech',
            scrolling: 'no',
            marginWidth: 0,
            marginHeight: 0,
            frameBorder: 0
          });

          this.el_.setAttribute('allowFullScreen', '');

          this.playerEl_.insertBefore(this.el_, this.playerEl_.firstChild);

          if(/MSIE (\d+\.\d+);/.test(navigator.userAgent)) {
            var ieVersion = Number(RegExp.$1);
            this.addIframeBlocker(ieVersion);
          } else if(!/(iPad|iPhone|iPod|Android)/g.test(navigator.userAgent)) {
            // the pointer-events: none block the mobile player
            this.el_.className += ' onDesktop';
            this.addIframeBlocker();
          }

          this.parseSrc(player.options()['src']);

          this.playOnReady = this.player_.options()['autoplay'] && this.playVideoIsAllowed;
          this.forceHTML5 = !!(
            typeof this.player_.options()['forceHTML5'] === 'undefined' ||
              this.player_.options()['forceHTML5'] === true
            );

          this.updateIframeSrc();

          var self = this;

          player.ready(function() {
            if (self.player_.options()['controls']) {
              var controlBar = self.playerEl_.querySelectorAll('.vjs-control-bar')[0];
              if (controlBar) {
                controlBar.appendChild(self.qualityButton);
              }
            }

            if(self.playOnReady && !self.player_.options()['ytcontrols']) {
              if(typeof self.player_.loadingSpinner !== 'undefined') {
                self.player_.loadingSpinner.show();
              }
              if(typeof self.player_.bigPlayButton !== 'undefined') {
                self.player_.bigPlayButton.hide();
              }
            }

            player.trigger('loadstart');
          });

          this.on('dispose', function() {
            if(this.ytplayer) {
              this.ytplayer.destroy();
            }

            if(!this.player_.options()['ytcontrols']) {
              this.player_.off('waiting', this.bindedWaiting);
            }

            // Remove the poster
            this.playerEl_.querySelectorAll('.vjs-poster')[0].style.backgroundImage = 'none';

            // If still connected to the DOM, remove it.
            if(this.el_.parentNode) {
              this.el_.parentNode.removeChild(this.el_);
            }

            // Get rid of the created DOM elements
            if (this.qualityButton.parentNode) {
              this.qualityButton.parentNode.removeChild(this.qualityButton);
            }

            if(typeof this.player_.loadingSpinner !== 'undefined') {
              this.player_.loadingSpinner.hide();
            }
            if(typeof this.player_.bigPlayButton !== 'undefined') {
              this.player_.bigPlayButton.hide();
            }

            if(this.iframeblocker) {
              this.playerEl_.removeChild(this.iframeblocker);
            }
          });
        }
      });

      videojs.Youtube.prototype.updateIframeSrc = function() {
        var params = {
          enablejsapi: 1,
          /*jshint -W106 */
          iv_load_policy: 3,
          /*jshint +W106 */
          playerapiid: this.id(),
          disablekb: 1,
          wmode: 'transparent',
          controls: (this.player_.options()['ytcontrols']) ? 1 : 0,
          html5: (this.player_.options()['forceHTML5']) ? 1 : null,
          playsinline: (this.player_.options()['playsInline']) ? 1 : 0,
          showinfo: 0,
          rel: 0,
          autoplay: (this.playOnReady) ? 1 : 0,
          loop: (this.player_.options()['loop']) ? 1 : 0,
          list: this.playlistId,
          vq: this.userQuality,
          origin: window.location.protocol + '//' + window.location.host
        };

        var isLocalProtocol = window.location.protocol === 'file:' || window.location.protocol === 'app:';

        // When running with no Web server, we can't specify the origin or it will break the YouTube API messages
        if(isLocalProtocol) {
          delete params.origin;
        }

        // Delete unset properties
        for(var prop in params) {
          if(params.hasOwnProperty(prop) &&
            ( typeof params[ prop ] === 'undefined' || params[ prop ] === null )
            ) {
            delete params[ prop ];
          }
        }
        var self = this;

        if(!this.videoId && !this.playlistId) {
          this.el_.src = 'about:blank';
          setTimeout(function() {
            self.triggerReady();
          }, 500);
        } else {
          this.el_.src = 'https://www.youtube.com/embed/' +
                         (this.videoId || 'videoseries') + '?' + videojs.Youtube.makeQueryString(params);

          if(this.player_.options()['ytcontrols']) {
            // Disable the video.js controls if we use the YouTube controls
            this.player_.controls(false);
          } else if(this.videoId && (typeof this.player_.poster() === 'undefined' || this.player_.poster().length === 0)) {
            // Wait here because the tech is still null in constructor
            setTimeout(function() {
              self.player_.poster('https://img.youtube.com/vi/' + self.videoId + '/0.jpg');
            }, 100);
          }

          this.bindedWaiting = function() {
            self.onWaiting();
          };

          this.player_.on('waiting', this.bindedWaiting);

          if(videojs.Youtube.apiReady) {
            this.loadYoutube();
          } else {
            // Add to the queue because the YouTube API is not ready
            videojs.Youtube.loadingQueue.push(this);

            // Load the YouTube API if it is the first YouTube video
            if(!videojs.Youtube.apiLoading) {
              var tag = document.createElement('script');
              tag.onerror = function(e) {
                self.onError(e);
              };
              tag.src = 'https://www.youtube.com/iframe_api';
              var firstScriptTag = document.getElementsByTagName('script')[0];
              firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
              videojs.Youtube.apiLoading = true;
            }
          }
        }
      };

      videojs.Youtube.prototype.onWaiting = function(/*e*/) {
        // Make sure to hide the play button while the spinner is there
        if(typeof this.player_.bigPlayButton !== 'undefined') {
          this.player_.bigPlayButton.hide();
        }
      };

      videojs.Youtube.prototype.addIframeBlocker = function(ieVersion) {
        this.iframeblocker = videojs.Component.prototype.createEl('div');

        this.iframeblocker.className = 'iframeblocker';

        this.iframeblocker.style.position = 'absolute';
        this.iframeblocker.style.left = 0;
        this.iframeblocker.style.right = 0;
        this.iframeblocker.style.top = 0;
        this.iframeblocker.style.bottom = 0;

        // Odd quirk for IE8 (doesn't support rgba)
        if(ieVersion && ieVersion < 9) {
          this.iframeblocker.style.opacity = 0.01;
        } else {
          this.iframeblocker.style.background = 'rgba(255, 255, 255, 0.01)';
        }

        var self = this;
        addEventListener(this.iframeblocker, 'mousemove', function(e) {
          if(!self.player_.userActive()) {
            self.player_.userActive(true);
          }

          e.stopPropagation();
          e.preventDefault();
        });

        addEventListener(this.iframeblocker, 'click', function(/*e*/) {
          if(self.paused()) {
            self.play();
          } else {
            self.pause();
          }
        });

        this.playerEl_.insertBefore(this.iframeblocker, this.el_.nextSibling);
      };

      videojs.Youtube.prototype.parseSrc = function(src) {
        this.srcVal = src;

        if(src) {
          // Regex to parse the video ID
          var regId = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
          var match = src.match(regId);

          if(match && match[2].length === 11) {
            this.videoId = match[2];
          } else {
            this.videoId = null;
          }

          // Regex to parse the playlist ID
          var regPlaylist = /[?&]list=([^#\&\?]+)/;
          match = src.match(regPlaylist);

          if(match !== null && match.length > 1) {
            this.playlistId = match[1];
          } else {
            // Make sure their is no playlist
            if(this.playlistId) {
              delete this.playlistId;
            }
          }

          // Parse video quality option
          var regVideoQuality = /[?&]vq=([^#\&\?]+)/;
          match = src.match(regVideoQuality);

          if(match !== null && match.length > 1) {
            this.userQuality = match[1];
            videojs.Youtube.appendQualityLabel(this.qualityTitle, this.userQuality);
          }
        }
      };

      videojs.Youtube.prototype.src = function(src) {
        if(typeof src !== 'undefined') {
          this.parseSrc(src);

          if(this.el_.src === 'about:blank') {
            this.updateIframeSrc();
            return;
          }

          delete this.defaultQuality;

          if(this.videoId !== null) {
            if(this.player_.options()['autoplay'] && this.playVideoIsAllowed) {
              this.ytplayer.loadVideoById({
                videoId: this.videoId,
                suggestedQuality: this.userQuality
              });
            } else {
              this.ytplayer.cueVideoById({
                videoId: this.videoId,
                suggestedQuality: this.userQuality
              });
            }

            // Update the poster
            this.playerEl_.querySelectorAll('.vjs-poster')[0].style.backgroundImage =
              'url(https://img.youtube.com/vi/' + this.videoId + '/0.jpg)';
            this.player_.poster('https://img.youtube.com/vi/' + this.videoId + '/0.jpg');
          }
          /* else Invalid URL */
        }

        return this.srcVal;
      };

      videojs.Youtube.prototype.load = function() {
      };

      videojs.Youtube.prototype.play = function() {
        if(this.videoId !== null) {

          // Make sure to not display the spinner for mobile
          if(!this.player_.options()['ytcontrols']) {
            // Display the spinner until the video is playing by YouTube
            this.player_.trigger('waiting');
          }

          if(this.isReady_) {
            // Sync the player volume with YouTube
            this.ytplayer.setVolume(this.player_.volume() * 100);

            if(this.volumeVal > 0) {
              this.ytplayer.unMute();
            } else {
              this.ytplayer.mute();
            }

            if(this.playVideoIsAllowed) {
              this.ytplayer.playVideo();
            }
          } else {
            this.playOnReady = true;
          }
        }
      };

      videojs.Youtube.prototype.pause = function() {
        if(this.ytplayer) {
          this.ytplayer.pauseVideo();
        }
      };
      videojs.Youtube.prototype.paused = function() {
        return (this.ytplayer) ?
          (this.lastState !== YT.PlayerState.PLAYING && this.lastState !== YT.PlayerState.BUFFERING)
          : true;
      };
      videojs.Youtube.prototype.currentTime = function() {
        return (this.ytplayer && this.ytplayer.getCurrentTime) ? this.ytplayer.getCurrentTime() : 0;
      };
      videojs.Youtube.prototype.setCurrentTime = function(seconds) {
        this.ytplayer.seekTo(seconds, true);
        this.player_.trigger('timeupdate');
        this.player_.trigger('seeking');
        this.isSeeking = true;
      };
      videojs.Youtube.prototype.playbackRate = function() {
        return (this.ytplayer && this.ytplayer.getPlaybackRate) ? this.ytplayer.getPlaybackRate() : 1.0;
      };
      videojs.Youtube.prototype.setPlaybackRate = function(suggestedRate) {
        if (this.ytplayer && this.ytplayer.setPlaybackRate) {
          this.ytplayer.setPlaybackRate(suggestedRate);
          var self = this;
          setTimeout(function () {
            self.player_.trigger('ratechange');
          }, 100);
        }
      };
      videojs.Youtube.prototype.duration = function() {
        return (this.ytplayer && this.ytplayer.getDuration) ? this.ytplayer.getDuration() : 0;
      };
      videojs.Youtube.prototype.currentSrc = function() {
        return this.srcVal;
      };
      videojs.Youtube.prototype.ended = function() {
        return (this.ytplayer) ? (this.lastState === YT.PlayerState.ENDED) : false;
      };

      videojs.Youtube.prototype.volume = function() {
        if(this.ytplayer && isNaN(this.volumeVal)) {
          this.volumeVal = this.ytplayer.getVolume() / 100.0;
          this.volumeVal = (isNaN(this.volumeVal)) ? 1 : this.volumeVal;
          this.player_.volume(this.volumeVal);
        }

        return this.volumeVal;
      };

      videojs.Youtube.prototype.setVolume = function(percentAsDecimal) {
        if(typeof(percentAsDecimal) !== 'undefined' && percentAsDecimal !== this.volumeVal) {
          this.ytplayer.setVolume(percentAsDecimal * 100.0);
          this.volumeVal = percentAsDecimal;
          this.player_.trigger('volumechange');
        }
      };

      videojs.Youtube.prototype.muted = function() {
        return this.mutedVal;
      };
      videojs.Youtube.prototype.setMuted = function(muted) {
        if(muted) {
          this.storedVolume = this.volumeVal;
          this.ytplayer.mute();
          this.player_.volume(0);
        } else {
          this.ytplayer.unMute();
          this.player_.volume(this.storedVolume);
        }

        this.mutedVal = muted;

        this.player_.trigger('volumechange');
      };

      videojs.Youtube.prototype.buffered = function() {
        if(this.ytplayer && this.ytplayer.getVideoBytesLoaded) {
          var loadedBytes = this.ytplayer.getVideoBytesLoaded();
          var totalBytes = this.ytplayer.getVideoBytesTotal();
          if(!loadedBytes || !totalBytes) {
            return 0;
          }

          var duration = this.ytplayer.getDuration();
          var secondsBuffered = (loadedBytes / totalBytes) * duration;
          var secondsOffset = (this.ytplayer.getVideoStartBytes() / totalBytes) * duration;

          return videojs.createTimeRange(secondsOffset, secondsOffset + secondsBuffered);
        } else {
          return videojs.createTimeRange(0, 0);
        }
      };

      videojs.Youtube.prototype.supportsFullScreen = function() {
        if (typeof this.el_.webkitEnterFullScreen === 'function') {

            // Seems to be broken in Chromium/Chrome && Safari in Leopard
            if (/Android/.test(videojs.USER_AGENT) || !/Chrome|Mac OS X 10.5/.test(videojs.USER_AGENT)) {
                return true;
            }
        }
        return false;
      };

      // YouTube is supported on all platforms
      videojs.Youtube.isSupported = function() {
        return true;
      };

      // You can use video/youtube as a media in your HTML5 video to specify the source
      videojs.Youtube.canPlaySource = function(srcObj) {
        return (srcObj.type === 'video/youtube');
      };

      // Always can control the volume
      videojs.Youtube.canControlVolume = function() {
        return true;
      };

      ////////////////////////////// YouTube specific functions //////////////////////////////

      // All videos created before YouTube API is loaded
      videojs.Youtube.loadingQueue = [];

      // Create the YouTube player
      videojs.Youtube.prototype.loadYoutube = function() {
        var self = this;
        this.ytplayer = new YT.Player(this.id_, {
          events: {
            onReady: function(e) {
              e.target.vjsTech.onReady();
              self.player_.trigger('ratechange');
            },
            onStateChange: function(e) {
              e.target.vjsTech.onStateChange(e.data);
            },
            onPlaybackQualityChange: function(e) {
              e.target.vjsTech.onPlaybackQualityChange(e.data);
            },
            onError: function(e) {
              e.target.vjsTech.onError(e.data);
            }
          }
        });

        this.ytplayer.vjsTech = this;
      };

      // Transform a JavaScript object into URL params
      videojs.Youtube.makeQueryString = function(args) {
        var array = ['modestbranding=1'];
        for(var key in args) {
          if(args.hasOwnProperty(key)) {
            array.push(key + '=' + args[key]);
          }
        }

        return array.join('&');
      };

      // Called when YouTube API is ready to be used
      window.onYouTubeIframeAPIReady = function() {
        var yt;
        while((yt = videojs.Youtube.loadingQueue.shift())) {
          yt.loadYoutube();
        }
        videojs.Youtube.loadingQueue = [];
        videojs.Youtube.apiReady = true;
      };

      videojs.Youtube.prototype.onReady = function() {
        this.isReady_ = true;
        this.triggerReady();

        this.player_.trigger('loadedmetadata');

        // The duration is loaded so we might as well fire off the timeupdate and duration events
        // this allows for the duration of the video (timeremaining) to be displayed if styled
        // to show the control bar initially. This gives the user the ability to see how long the video
        // is before clicking play
        this.player_.trigger('durationchange');
        this.player_.trigger('timeupdate');

        // Let the player take care of itself as soon as the YouTube is ready
        // The loading spinner while waiting for the tech would be impossible otherwise
        if (typeof this.player_.loadingSpinner !== 'undefined' && !this.isIos && !this.isAndroid) {
          this.player_.loadingSpinner.hide();
        }

        if(this.player_.options()['muted']) {
          this.setMuted(true);
        }

        // Set the poster of the first video of the playlist if not specified
        if (!this.videoId && this.playlistId) {
          this.videoId = this.ytplayer.getPlaylist()[0];
          this.player_.poster('https://img.youtube.com/vi/' + this.videoId + '/0.jpg');
        }

        // Play ASAP if they clicked play before it's ready
        if(this.playOnReady) {
          this.playOnReady = false;
          this.play();
        }
      };

      videojs.Youtube.prototype.updateQualities = function() {

        function setupEventListener(el) {
          addEventListener(el, 'click', function() {
            var quality = this.getAttribute('data-val');
            self.ytplayer.setPlaybackQuality(quality);

            self.userQuality = quality;
            videojs.Youtube.appendQualityLabel(self.qualityTitle, quality);

            var selected = self.qualityMenuContent.querySelector('.vjs-selected');
            if(selected) {
              videojs.Youtube.removeClass(selected, 'vjs-selected');
            }

            videojs.Youtube.addClass(this, 'vjs-selected');
          });
        }

        var qualities = this.ytplayer.getAvailableQualityLevels();
        var self = this;

        if(qualities.indexOf(this.userQuality) < 0) {
          videojs.Youtube.appendQualityLabel(self.qualityTitle, this.defaultQuality);
        }

        if(qualities.length === 0) {
          this.qualityButton.style.display = 'none';
        } else {
          this.qualityButton.style.display = '';

          while(this.qualityMenuContent.hasChildNodes()) {
            this.qualityMenuContent.removeChild(this.qualityMenuContent.lastChild);
          }

          for(var i = 0; i < qualities.length; ++i) {
            var el = document.createElement('li');
            el.setAttribute('class', 'vjs-menu-item');
            el.setAttribute('data-val', qualities[i]);
            videojs.Youtube.appendQualityLabel(el, qualities[i]);
            if(qualities[i] === this.quality) {
              videojs.Youtube.addClass(el, 'vjs-selected');
            }
            setupEventListener(el);

            this.qualityMenuContent.appendChild(el);
          }
        }
      };

      videojs.Youtube.prototype.onStateChange = function(state) {
        if(state !== this.lastState) {
          switch(state) {
            case -1:
              this.player_.trigger('durationchange');
              break;

            case YT.PlayerState.ENDED:
              var stopPlaying = true;

              // Stop the playlist when it is starting over
              if (this.playlistId && !this.player_.options()['loop']) {
                stopPlaying = this.ytplayer.getPlaylistIndex() === 0;
              }

              if (stopPlaying) {
                // Replace YouTube play button by our own
                if(!this.player_.options()['ytcontrols']) {
                  this.playerEl_.querySelectorAll('.vjs-poster')[0].style.display = 'block';
                  if(typeof this.player_.bigPlayButton !== 'undefined') {
                    this.player_.bigPlayButton.show();
                  }
                }

                this.player_.trigger('ended');
              }
              break;

            case YT.PlayerState.PLAYING:
              this.playerEl_.querySelectorAll('.vjs-poster')[0].style.display = 'none';

              this.playVideoIsAllowed = true;
              this.updateQualities();
              this.player_.trigger('timeupdate');
              this.player_.trigger('durationchange');
              this.player_.trigger('playing');
              this.player_.trigger('play');

              if (this.isSeeking) {
                this.player_.trigger('seeked');
                this.isSeeking = false;
              }
              break;

            case YT.PlayerState.PAUSED:
              this.player_.trigger('pause');
              break;

            case YT.PlayerState.BUFFERING:
              this.player_.trigger('timeupdate');

              // Make sure to not display the spinner for mobile
              if(!this.player_.options()['ytcontrols']) {
                this.player_.trigger('waiting');
              }
              break;

            case YT.PlayerState.CUED:
              break;
          }

          this.lastState = state;
        }
      };

      videojs.Youtube.convertQualityName = function(name) {
        switch(name) {
          case '144p':
            return 'tiny';

          case '240p':
            return 'small';

          case '360p':
            return 'medium';

          case '480p':
            return 'large';

          case '720p':
            return 'hd720';

          case '1080p':
            return 'hd1080';

          case '1440p':
            return 'hd1440';

          case '2160p':
            return 'hd2160';
        }

        return 'auto';
      };

      videojs.Youtube.parseQualityName = function(name) {
        switch(name) {
          case 'tiny':
            return '144p';

          case 'small':
            return '240p';

          case 'medium':
            return '360p';

          case 'large':
            return '480p';

          case 'hd720':
            return '720p';

          case 'hd1080':
            return '1080p';

          case 'hd1440':
            return '1440p';

          case 'hd2160':
            return '2160p';
        }

        return 'auto';
      };

      videojs.Youtube.appendQualityLabel = function(element, quality) {
        setInnerText(element, videojs.Youtube.parseQualityName(quality));

        var label = document.createElement('span');
        label.setAttribute('class', 'vjs-hd-label');

        switch(quality) {
          case 'hd720':
          case 'hd1080':
          case 'hd1440':
            setInnerText(label, 'HD');
            element.appendChild(label);
            break;

          case 'hd2160':
            setInnerText(label, '4K');
            element.appendChild(label);
            break;
        }
      };

      videojs.Youtube.prototype.onPlaybackQualityChange = function(quality) {
        if(typeof this.defaultQuality === 'undefined') {
          this.defaultQuality = quality;

          if(typeof this.userQuality !== 'undefined') {
            return;
          }
        }

        this.quality = quality;
        videojs.Youtube.appendQualityLabel(this.qualityTitle, quality);

        switch(quality) {
          case 'medium':
            this.player_.videoWidth = 480;
            this.player_.videoHeight = 360;
            break;

          case 'large':
            this.player_.videoWidth = 640;
            this.player_.videoHeight = 480;
            break;

          case 'hd720':
            this.player_.videoWidth = 960;
            this.player_.videoHeight = 720;
            break;

          case 'hd1080':
            this.player_.videoWidth = 1440;
            this.player_.videoHeight = 1080;
            break;

          case 'highres':
            this.player_.videoWidth = 1920;
            this.player_.videoHeight = 1080;
            break;

          case 'small':
            this.player_.videoWidth = 320;
            this.player_.videoHeight = 240;
            break;

          case 'tiny':
            this.player_.videoWidth = 144;
            this.player_.videoHeight = 108;
            break;

          default:
            this.player_.videoWidth = 0;
            this.player_.videoHeight = 0;
            break;
        }

        this.player_.trigger('ratechange');
      };

      videojs.Youtube.prototype.onError = function(error) {
        this.player_.error(error);
      };

      /**
       * Add a CSS class name to an element
       * @param {Element} element    Element to add class name to
       * @param {String} classToAdd Classname to add
       */
      videojs.Youtube.addClass = function(element, classToAdd) {
        if((' ' + element.className + ' ').indexOf(' ' + classToAdd + ' ') === -1) {
          element.className = element.className === '' ? classToAdd : element.className + ' ' + classToAdd;
        }
      };

      /**
       * Remove a CSS class name from an element
       * @param {Element} element    Element to remove from class name
       * @param {String} classToRemove Classname to remove
       */
      videojs.Youtube.removeClass = function(element, classToRemove) {
        var classNames, i;

        if(element.className.indexOf(classToRemove) === -1) {
          return;
        }

        classNames = element.className.split(' ');

        // no arr.indexOf in ie8, and we don't want to add a big shim
        for(i = classNames.length - 1; i >= 0; i--) {
          if(classNames[i] === classToRemove) {
            classNames.splice(i, 1);
          }
        }

        element.className = classNames.join(' ');
      };

      // Cross-browsers support (IE8 wink wink)
      function setInnerText(element, text) {
        if(typeof element === 'undefined') {
          return false;
        }

        var textProperty = ('innerText' in element) ? 'innerText' : 'textContent';

        try {
          element[textProperty] = text;
        } catch(anException) {
          //IE<9 FIX
          element.setAttribute('innerText', text);
        }
      }


      // Stretch the YouTube poster
      var style = document.createElement('style');
      var def = ' ' +
        '.vjs-youtube .vjs-poster { background-size: 100%!important; }' +
        '.vjs-youtube .vjs-poster, ' +
        '.vjs-youtube .vjs-loading-spinner, ' +
        '.vjs-youtube .vjs-big-play-button, .vjs-youtube .vjs-text-track-display{ pointer-events: none !important; }' +
        '.vjs-youtube.vjs-user-active .iframeblocker { display: none; }' +
        '.vjs-youtube.vjs-user-inactive .vjs-tech.onDesktop { pointer-events: none; }' +
        '.vjs-quality-button > div:first-child > span:first-child { position:relative;top:7px }';

      style.setAttribute('type', 'text/css');
      document.getElementsByTagName('head')[0].appendChild(style);

      if(style.styleSheet) {
        style.styleSheet.cssText = def;
      } else {
        style.appendChild(document.createTextNode(def));
      }

      // IE8 fix for indexOf
      if(!Array.prototype.indexOf) {
        Array.prototype.indexOf = function(elt /*, from*/) {
          var len = this.length >>> 0; // jshint ignore:line

          var from = Number(arguments[1]) || 0;
          from = (from < 0) ?
            Math.ceil(from)
            : Math.floor(from);
          if(from < 0) {
            from += len;
          }

          for(; from < len; from++) {
            if(from in this && this[from] === elt) {
              return from;
            }
          }
          return -1;
        };
      }
    })();


    /* Helpers/Libraries */

    //     Underscore.js 1.7.0
    //     http://underscorejs.org
    //     (c) 2009-2014 Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
    //     Underscore may be freely distributed under the MIT license.

    (function() {

      // Baseline setup
      // --------------

      // Establish the root object, `window` in the browser, or `exports` on the server.
      var root = this;

      // Save the previous value of the `_` variable.
      var previousUnderscore = root._;

      // Save bytes in the minified (but not gzipped) version:
      var ArrayProto = Array.prototype, ObjProto = Object.prototype, FuncProto = Function.prototype;

      // Create quick reference variables for speed access to core prototypes.
      var
        push             = ArrayProto.push,
        slice            = ArrayProto.slice,
        concat           = ArrayProto.concat,
        toString         = ObjProto.toString,
        hasOwnProperty   = ObjProto.hasOwnProperty;

      // All **ECMAScript 5** native function implementations that we hope to use
      // are declared here.
      var
        nativeIsArray      = Array.isArray,
        nativeKeys         = Object.keys,
        nativeBind         = FuncProto.bind;

      // Create a safe reference to the Underscore object for use below.
      var _ = function(obj) {
        if (obj instanceof _) return obj;
        if (!(this instanceof _)) return new _(obj);
        this._wrapped = obj;
      };

      // Export the Underscore object for **Node.js**, with
      // backwards-compatibility for the old `require()` API. If we're in
      // the browser, add `_` as a global object.
      if (typeof exports !== 'undefined') {
        if (typeof module !== 'undefined' && module.exports) {
          exports = module.exports = _;
        }
        exports._ = _;
      } else {
        root._ = _;
      }

      // Current version.
      _.VERSION = '1.7.0';

      // Internal function that returns an efficient (for current engines) version
      // of the passed-in callback, to be repeatedly applied in other Underscore
      // functions.
      var createCallback = function(func, context, argCount) {
        if (context === void 0) return func;
        switch (argCount == null ? 3 : argCount) {
          case 1: return function(value) {
            return func.call(context, value);
          };
          case 2: return function(value, other) {
            return func.call(context, value, other);
          };
          case 3: return function(value, index, collection) {
            return func.call(context, value, index, collection);
          };
          case 4: return function(accumulator, value, index, collection) {
            return func.call(context, accumulator, value, index, collection);
          };
        }
        return function() {
          return func.apply(context, arguments);
        };
      };

      // A mostly-internal function to generate callbacks that can be applied
      // to each element in a collection, returning the desired result ā€” either
      // identity, an arbitrary callback, a property matcher, or a property accessor.
      _.iteratee = function(value, context, argCount) {
        if (value == null) return _.identity;
        if (_.isFunction(value)) return createCallback(value, context, argCount);
        if (_.isObject(value)) return _.matches(value);
        return _.property(value);
      };

      // Collection Functions
      // --------------------

      // The cornerstone, an `each` implementation, aka `forEach`.
      // Handles raw objects in addition to array-likes. Treats all
      // sparse array-likes as if they were dense.
      _.each = _.forEach = function(obj, iteratee, context) {
        if (obj == null) return obj;
        iteratee = createCallback(iteratee, context);
        var i, length = obj.length;
        if (length === +length) {
          for (i = 0; i < length; i++) {
            iteratee(obj[i], i, obj);
          }
        } else {
          var keys = _.keys(obj);
          for (i = 0, length = keys.length; i < length; i++) {
            iteratee(obj[keys[i]], keys[i], obj);
          }
        }
        return obj;
      };

      // Return the results of applying the iteratee to each element.
      _.map = _.collect = function(obj, iteratee, context) {
        if (obj == null) return [];
        iteratee = _.iteratee(iteratee, context);
        var keys = obj.length !== +obj.length && _.keys(obj),
            length = (keys || obj).length,
            results = Array(length),
            currentKey;
        for (var index = 0; index < length; index++) {
          currentKey = keys ? keys[index] : index;
          results[index] = iteratee(obj[currentKey], currentKey, obj);
        }
        return results;
      };

      var reduceError = 'Reduce of empty array with no initial value';

      // **Reduce** builds up a single result from a list of values, aka `inject`,
      // or `foldl`.
      _.reduce = _.foldl = _.inject = function(obj, iteratee, memo, context) {
        if (obj == null) obj = [];
        iteratee = createCallback(iteratee, context, 4);
        var keys = obj.length !== +obj.length && _.keys(obj),
            length = (keys || obj).length,
            index = 0, currentKey;
        if (arguments.length < 3) {
          if (!length) throw new TypeError(reduceError);
          memo = obj[keys ? keys[index++] : index++];
        }
        for (; index < length; index++) {
          currentKey = keys ? keys[index] : index;
          memo = iteratee(memo, obj[currentKey], currentKey, obj);
        }
        return memo;
      };

      // The right-associative version of reduce, also known as `foldr`.
      _.reduceRight = _.foldr = function(obj, iteratee, memo, context) {
        if (obj == null) obj = [];
        iteratee = createCallback(iteratee, context, 4);
        var keys = obj.length !== + obj.length && _.keys(obj),
            index = (keys || obj).length,
            currentKey;
        if (arguments.length < 3) {
          if (!index) throw new TypeError(reduceError);
          memo = obj[keys ? keys[--index] : --index];
        }
        while (index--) {
          currentKey = keys ? keys[index] : index;
          memo = iteratee(memo, obj[currentKey], currentKey, obj);
        }
        return memo;
      };

      // Return the first value which passes a truth test. Aliased as `detect`.
      _.find = _.detect = function(obj, predicate, context) {
        var result;
        predicate = _.iteratee(predicate, context);
        _.some(obj, function(value, index, list) {
          if (predicate(value, index, list)) {
            result = value;
            return true;
          }
        });
        return result;
      };

      // Return all the elements that pass a truth test.
      // Aliased as `select`.
      _.filter = _.select = function(obj, predicate, context) {
        var results = [];
        if (obj == null) return results;
        predicate = _.iteratee(predicate, context);
        _.each(obj, function(value, index, list) {
          if (predicate(value, index, list)) results.push(value);
        });
        return results;
      };

      // Return all the elements for which a truth test fails.
      _.reject = function(obj, predicate, context) {
        return _.filter(obj, _.negate(_.iteratee(predicate)), context);
      };

      // Determine whether all of the elements match a truth test.
      // Aliased as `all`.
      _.every = _.all = function(obj, predicate, context) {
        if (obj == null) return true;
        predicate = _.iteratee(predicate, context);
        var keys = obj.length !== +obj.length && _.keys(obj),
            length = (keys || obj).length,
            index, currentKey;
        for (index = 0; index < length; index++) {
          currentKey = keys ? keys[index] : index;
          if (!predicate(obj[currentKey], currentKey, obj)) return false;
        }
        return true;
      };

      // Determine if at least one element in the object matches a truth test.
      // Aliased as `any`.
      _.some = _.any = function(obj, predicate, context) {
        if (obj == null) return false;
        predicate = _.iteratee(predicate, context);
        var keys = obj.length !== +obj.length && _.keys(obj),
            length = (keys || obj).length,
            index, currentKey;
        for (index = 0; index < length; index++) {
          currentKey = keys ? keys[index] : index;
          if (predicate(obj[currentKey], currentKey, obj)) return true;
        }
        return false;
      };

      // Determine if the array or object contains a given value (using `===`).
      // Aliased as `include`.
      _.contains = _.include = function(obj, target) {
        if (obj == null) return false;
        if (obj.length !== +obj.length) obj = _.values(obj);
        return _.indexOf(obj, target) >= 0;
      };

      // Invoke a method (with arguments) on every item in a collection.
      _.invoke = function(obj, method) {
        var args = slice.call(arguments, 2);
        var isFunc = _.isFunction(method);
        return _.map(obj, function(value) {
          return (isFunc ? method : value[method]).apply(value, args);
        });
      };

      // Convenience version of a common use case of `map`: fetching a property.
      _.pluck = function(obj, key) {
        return _.map(obj, _.property(key));
      };

      // Convenience version of a common use case of `filter`: selecting only objects
      // containing specific `key:value` pairs.
      _.where = function(obj, attrs) {
        return _.filter(obj, _.matches(attrs));
      };

      // Convenience version of a common use case of `find`: getting the first object
      // containing specific `key:value` pairs.
      _.findWhere = function(obj, attrs) {
        return _.find(obj, _.matches(attrs));
      };

      // Return the maximum element (or element-based computation).
      _.max = function(obj, iteratee, context) {
        var result = -Infinity, lastComputed = -Infinity,
            value, computed;
        if (iteratee == null && obj != null) {
          obj = obj.length === +obj.length ? obj : _.values(obj);
          for (var i = 0, length = obj.length; i < length; i++) {
            value = obj[i];
            if (value > result) {
              result = value;
            }
          }
        } else {
          iteratee = _.iteratee(iteratee, context);
          _.each(obj, function(value, index, list) {
            computed = iteratee(value, index, list);
            if (computed > lastComputed || computed === -Infinity && result === -Infinity) {
              result = value;
              lastComputed = computed;
            }
          });
        }
        return result;
      };

      // Return the minimum element (or element-based computation).
      _.min = function(obj, iteratee, context) {
        var result = Infinity, lastComputed = Infinity,
            value, computed;
        if (iteratee == null && obj != null) {
          obj = obj.length === +obj.length ? obj : _.values(obj);
          for (var i = 0, length = obj.length; i < length; i++) {
            value = obj[i];
            if (value < result) {
              result = value;
            }
          }
        } else {
          iteratee = _.iteratee(iteratee, context);
          _.each(obj, function(value, index, list) {
            computed = iteratee(value, index, list);
            if (computed < lastComputed || computed === Infinity && result === Infinity) {
              result = value;
              lastComputed = computed;
            }
          });
        }
        return result;
      };

      // Shuffle a collection, using the modern version of the
      // [Fisher-Yates shuffle](http://en.wikipedia.org/wiki/Fisherā€“Yates_shuffle).
      _.shuffle = function(obj) {
        var set = obj && obj.length === +obj.length ? obj : _.values(obj);
        var length = set.length;
        var shuffled = Array(length);
        for (var index = 0, rand; index < length; index++) {
          rand = _.random(0, index);
          if (rand !== index) shuffled[index] = shuffled[rand];
          shuffled[rand] = set[index];
        }
        return shuffled;
      };

      // Sample **n** random values from a collection.
      // If **n** is not specified, returns a single random element.
      // The internal `guard` argument allows it to work with `map`.
      _.sample = function(obj, n, guard) {
        if (n == null || guard) {
          if (obj.length !== +obj.length) obj = _.values(obj);
          return obj[_.random(obj.length - 1)];
        }
        return _.shuffle(obj).slice(0, Math.max(0, n));
      };

      // Sort the object's values by a criterion produced by an iteratee.
      _.sortBy = function(obj, iteratee, context) {
        iteratee = _.iteratee(iteratee, context);
        return _.pluck(_.map(obj, function(value, index, list) {
          return {
            value: value,
            index: index,
            criteria: iteratee(value, index, list)
          };
        }).sort(function(left, right) {
          var a = left.criteria;
          var b = right.criteria;
          if (a !== b) {
            if (a > b || a === void 0) return 1;
            if (a < b || b === void 0) return -1;
          }
          return left.index - right.index;
        }), 'value');
      };

      // An internal function used for aggregate "group by" operations.
      var group = function(behavior) {
        return function(obj, iteratee, context) {
          var result = {};
          iteratee = _.iteratee(iteratee, context);
          _.each(obj, function(value, index) {
            var key = iteratee(value, index, obj);
            behavior(result, value, key);
          });
          return result;
        };
      };

      // Groups the object's values by a criterion. Pass either a string attribute
      // to group by, or a function that returns the criterion.
      _.groupBy = group(function(result, value, key) {
        if (_.has(result, key)) result[key].push(value); else result[key] = [value];
      });

      // Indexes the object's values by a criterion, similar to `groupBy`, but for
      // when you know that your index values will be unique.
      _.indexBy = group(function(result, value, key) {
        result[key] = value;
      });

      // Counts instances of an object that group by a certain criterion. Pass
      // either a string attribute to count by, or a function that returns the
      // criterion.
      _.countBy = group(function(result, value, key) {
        if (_.has(result, key)) result[key]++; else result[key] = 1;
      });

      // Use a comparator function to figure out the smallest index at which
      // an object should be inserted so as to maintain order. Uses binary search.
      _.sortedIndex = function(array, obj, iteratee, context) {
        iteratee = _.iteratee(iteratee, context, 1);
        var value = iteratee(obj);
        var low = 0, high = array.length;
        while (low < high) {
          var mid = low + high >>> 1;
          if (iteratee(array[mid]) < value) low = mid + 1; else high = mid;
        }
        return low;
      };

      // Safely create a real, live array from anything iterable.
      _.toArray = function(obj) {
        if (!obj) return [];
        if (_.isArray(obj)) return slice.call(obj);
        if (obj.length === +obj.length) return _.map(obj, _.identity);
        return _.values(obj);
      };

      // Return the number of elements in an object.
      _.size = function(obj) {
        if (obj == null) return 0;
        return obj.length === +obj.length ? obj.length : _.keys(obj).length;
      };

      // Split a collection into two arrays: one whose elements all satisfy the given
      // predicate, and one whose elements all do not satisfy the predicate.
      _.partition = function(obj, predicate, context) {
        predicate = _.iteratee(predicate, context);
        var pass = [], fail = [];
        _.each(obj, function(value, key, obj) {
          (predicate(value, key, obj) ? pass : fail).push(value);
        });
        return [pass, fail];
      };

      // Array Functions
      // ---------------

      // Get the first element of an array. Passing **n** will return the first N
      // values in the array. Aliased as `head` and `take`. The **guard** check
      // allows it to work with `_.map`.
      _.first = _.head = _.take = function(array, n, guard) {
        if (array == null) return void 0;
        if (n == null || guard) return array[0];
        if (n < 0) return [];
        return slice.call(array, 0, n);
      };

      // Returns everything but the last entry of the array. Especially useful on
      // the arguments object. Passing **n** will return all the values in
      // the array, excluding the last N. The **guard** check allows it to work with
      // `_.map`.
      _.initial = function(array, n, guard) {
        return slice.call(array, 0, Math.max(0, array.length - (n == null || guard ? 1 : n)));
      };

      // Get the last element of an array. Passing **n** will return the last N
      // values in the array. The **guard** check allows it to work with `_.map`.
      _.last = function(array, n, guard) {
        if (array == null) return void 0;
        if (n == null || guard) return array[array.length - 1];
        return slice.call(array, Math.max(array.length - n, 0));
      };

      // Returns everything but the first entry of the array. Aliased as `tail` and `drop`.
      // Especially useful on the arguments object. Passing an **n** will return
      // the rest N values in the array. The **guard**
      // check allows it to work with `_.map`.
      _.rest = _.tail = _.drop = function(array, n, guard) {
        return slice.call(array, n == null || guard ? 1 : n);
      };

      // Trim out all falsy values from an array.
      _.compact = function(array) {
        return _.filter(array, _.identity);
      };

      // Internal implementation of a recursive `flatten` function.
      var flatten = function(input, shallow, strict, output) {
        if (shallow && _.every(input, _.isArray)) {
          return concat.apply(output, input);
        }
        for (var i = 0, length = input.length; i < length; i++) {
          var value = input[i];
          if (!_.isArray(value) && !_.isArguments(value)) {
            if (!strict) output.push(value);
          } else if (shallow) {
            push.apply(output, value);
          } else {
            flatten(value, shallow, strict, output);
          }
        }
        return output;
      };

      // Flatten out an array, either recursively (by default), or just one level.
      _.flatten = function(array, shallow) {
        return flatten(array, shallow, false, []);
      };

      // Return a version of the array that does not contain the specified value(s).
      _.without = function(array) {
        return _.difference(array, slice.call(arguments, 1));
      };

      // Produce a duplicate-free version of the array. If the array has already
      // been sorted, you have the option of using a faster algorithm.
      // Aliased as `unique`.
      _.uniq = _.unique = function(array, isSorted, iteratee, context) {
        if (array == null) return [];
        if (!_.isBoolean(isSorted)) {
          context = iteratee;
          iteratee = isSorted;
          isSorted = false;
        }
        if (iteratee != null) iteratee = _.iteratee(iteratee, context);
        var result = [];
        var seen = [];
        for (var i = 0, length = array.length; i < length; i++) {
          var value = array[i];
          if (isSorted) {
            if (!i || seen !== value) result.push(value);
            seen = value;
          } else if (iteratee) {
            var computed = iteratee(value, i, array);
            if (_.indexOf(seen, computed) < 0) {
              seen.push(computed);
              result.push(value);
            }
          } else if (_.indexOf(result, value) < 0) {
            result.push(value);
          }
        }
        return result;
      };

      // Produce an array that contains the union: each distinct element from all of
      // the passed-in arrays.
      _.union = function() {
        return _.uniq(flatten(arguments, true, true, []));
      };

      // Produce an array that contains every item shared between all the
      // passed-in arrays.
      _.intersection = function(array) {
        if (array == null) return [];
        var result = [];
        var argsLength = arguments.length;
        for (var i = 0, length = array.length; i < length; i++) {
          var item = array[i];
          if (_.contains(result, item)) continue;
          for (var j = 1; j < argsLength; j++) {
            if (!_.contains(arguments[j], item)) break;
          }
          if (j === argsLength) result.push(item);
        }
        return result;
      };

      // Take the difference between one array and a number of other arrays.
      // Only the elements present in just the first array will remain.
      _.difference = function(array) {
        var rest = flatten(slice.call(arguments, 1), true, true, []);
        return _.filter(array, function(value){
          return !_.contains(rest, value);
        });
      };

      // Zip together multiple lists into a single array -- elements that share
      // an index go together.
      _.zip = function(array) {
        if (array == null) return [];
        var length = _.max(arguments, 'length').length;
        var results = Array(length);
        for (var i = 0; i < length; i++) {
          results[i] = _.pluck(arguments, i);
        }
        return results;
      };

      // Converts lists into objects. Pass either a single array of `[key, value]`
      // pairs, or two parallel arrays of the same length -- one of keys, and one of
      // the corresponding values.
      _.object = function(list, values) {
        if (list == null) return {};
        var result = {};
        for (var i = 0, length = list.length; i < length; i++) {
          if (values) {
            result[list[i]] = values[i];
          } else {
            result[list[i][0]] = list[i][1];
          }
        }
        return result;
      };

      // Return the position of the first occurrence of an item in an array,
      // or -1 if the item is not included in the array.
      // If the array is large and already in sort order, pass `true`
      // for **isSorted** to use binary search.
      _.indexOf = function(array, item, isSorted) {
        if (array == null) return -1;
        var i = 0, length = array.length;
        if (isSorted) {
          if (typeof isSorted == 'number') {
            i = isSorted < 0 ? Math.max(0, length + isSorted) : isSorted;
          } else {
            i = _.sortedIndex(array, item);
            return array[i] === item ? i : -1;
          }
        }
        for (; i < length; i++) if (array[i] === item) return i;
        return -1;
      };

      _.lastIndexOf = function(array, item, from) {
        if (array == null) return -1;
        var idx = array.length;
        if (typeof from == 'number') {
          idx = from < 0 ? idx + from + 1 : Math.min(idx, from + 1);
        }
        while (--idx >= 0) if (array[idx] === item) return idx;
        return -1;
      };

      // Generate an integer Array containing an arithmetic progression. A port of
      // the native Python `range()` function. See
      // [the Python documentation](http://docs.python.org/library/functions.html#range).
      _.range = function(start, stop, step) {
        if (arguments.length <= 1) {
          stop = start || 0;
          start = 0;
        }
        step = step || 1;

        var length = Math.max(Math.ceil((stop - start) / step), 0);
        var range = Array(length);

        for (var idx = 0; idx < length; idx++, start += step) {
          range[idx] = start;
        }

        return range;
      };

      // Function (ahem) Functions
      // ------------------

      // Reusable constructor function for prototype setting.
      var Ctor = function(){};

      // Create a function bound to a given object (assigning `this`, and arguments,
      // optionally). Delegates to **ECMAScript 5**'s native `Function.bind` if
      // available.
      _.bind = function(func, context) {
        var args, bound;
        if (nativeBind && func.bind === nativeBind) return nativeBind.apply(func, slice.call(arguments, 1));
        if (!_.isFunction(func)) throw new TypeError('Bind must be called on a function');
        args = slice.call(arguments, 2);
        bound = function() {
          if (!(this instanceof bound)) return func.apply(context, args.concat(slice.call(arguments)));
          Ctor.prototype = func.prototype;
          var self = new Ctor;
          Ctor.prototype = null;
          var result = func.apply(self, args.concat(slice.call(arguments)));
          if (_.isObject(result)) return result;
          return self;
        };
        return bound;
      };

      // Partially apply a function by creating a version that has had some of its
      // arguments pre-filled, without changing its dynamic `this` context. _ acts
      // as a placeholder, allowing any combination of arguments to be pre-filled.
      _.partial = function(func) {
        var boundArgs = slice.call(arguments, 1);
        return function() {
          var position = 0;
          var args = boundArgs.slice();
          for (var i = 0, length = args.length; i < length; i++) {
            if (args[i] === _) args[i] = arguments[position++];
          }
          while (position < arguments.length) args.push(arguments[position++]);
          return func.apply(this, args);
        };
      };

      // Bind a number of an object's methods to that object. Remaining arguments
      // are the method names to be bound. Useful for ensuring that all callbacks
      // defined on an object belong to it.
      _.bindAll = function(obj) {
        var i, length = arguments.length, key;
        if (length <= 1) throw new Error('bindAll must be passed function names');
        for (i = 1; i < length; i++) {
          key = arguments[i];
          obj[key] = _.bind(obj[key], obj);
        }
        return obj;
      };

      // Memoize an expensive function by storing its results.
      _.memoize = function(func, hasher) {
        var memoize = function(key) {
          var cache = memoize.cache;
          var address = hasher ? hasher.apply(this, arguments) : key;
          if (!_.has(cache, address)) cache[address] = func.apply(this, arguments);
          return cache[address];
        };
        memoize.cache = {};
        return memoize;
      };

      // Delays a function for the given number of milliseconds, and then calls
      // it with the arguments supplied.
      _.delay = function(func, wait) {
        var args = slice.call(arguments, 2);
        return setTimeout(function(){
          return func.apply(null, args);
        }, wait);
      };

      // Defers a function, scheduling it to run after the current call stack has
      // cleared.
      _.defer = function(func) {
        return _.delay.apply(_, [func, 1].concat(slice.call(arguments, 1)));
      };

      // Returns a function, that, when invoked, will only be triggered at most once
      // during a given window of time. Normally, the throttled function will run
      // as much as it can, without ever going more than once per `wait` duration;
      // but if you'd like to disable the execution on the leading edge, pass
      // `{leading: false}`. To disable execution on the trailing edge, ditto.
      _.throttle = function(func, wait, options) {
        var context, args, result;
        var timeout = null;
        var previous = 0;
        if (!options) options = {};
        var later = function() {
          previous = options.leading === false ? 0 : _.now();
          timeout = null;
          result = func.apply(context, args);
          if (!timeout) context = args = null;
        };
        return function() {
          var now = _.now();
          if (!previous && options.leading === false) previous = now;
          var remaining = wait - (now - previous);
          context = this;
          args = arguments;
          if (remaining <= 0 || remaining > wait) {
            clearTimeout(timeout);
            timeout = null;
            previous = now;
            result = func.apply(context, args);
            if (!timeout) context = args = null;
          } else if (!timeout && options.trailing !== false) {
            timeout = setTimeout(later, remaining);
          }
          return result;
        };
      };

      // Returns a function, that, as long as it continues to be invoked, will not
      // be triggered. The function will be called after it stops being called for
      // N milliseconds. If `immediate` is passed, trigger the function on the
      // leading edge, instead of the trailing.
      _.debounce = function(func, wait, immediate) {
        var timeout, args, context, timestamp, result;

        var later = function() {
          var last = _.now() - timestamp;

          if (last < wait && last > 0) {
            timeout = setTimeout(later, wait - last);
          } else {
            timeout = null;
            if (!immediate) {
              result = func.apply(context, args);
              if (!timeout) context = args = null;
            }
          }
        };

        return function() {
          context = this;
          args = arguments;
          timestamp = _.now();
          var callNow = immediate && !timeout;
          if (!timeout) timeout = setTimeout(later, wait);
          if (callNow) {
            result = func.apply(context, args);
            context = args = null;
          }

          return result;
        };
      };

      // Returns the first function passed as an argument to the second,
      // allowing you to adjust arguments, run code before and after, and
      // conditionally execute the original function.
      _.wrap = function(func, wrapper) {
        return _.partial(wrapper, func);
      };

      // Returns a negated version of the passed-in predicate.
      _.negate = function(predicate) {
        return function() {
          return !predicate.apply(this, arguments);
        };
      };

      // Returns a function that is the composition of a list of functions, each
      // consuming the return value of the function that follows.
      _.compose = function() {
        var args = arguments;
        var start = args.length - 1;
        return function() {
          var i = start;
          var result = args[start].apply(this, arguments);
          while (i--) result = args[i].call(this, result);
          return result;
        };
      };

      // Returns a function that will only be executed after being called N times.
      _.after = function(times, func) {
        return function() {
          if (--times < 1) {
            return func.apply(this, arguments);
          }
        };
      };

      // Returns a function that will only be executed before being called N times.
      _.before = function(times, func) {
        var memo;
        return function() {
          if (--times > 0) {
            memo = func.apply(this, arguments);
          } else {
            func = null;
          }
          return memo;
        };
      };

      // Returns a function that will be executed at most one time, no matter how
      // often you call it. Useful for lazy initialization.
      _.once = _.partial(_.before, 2);

      // Object Functions
      // ----------------

      // Retrieve the names of an object's properties.
      // Delegates to **ECMAScript 5**'s native `Object.keys`
      _.keys = function(obj) {
        if (!_.isObject(obj)) return [];
        if (nativeKeys) return nativeKeys(obj);
        var keys = [];
        for (var key in obj) if (_.has(obj, key)) keys.push(key);
        return keys;
      };

      // Retrieve the values of an object's properties.
      _.values = function(obj) {
        var keys = _.keys(obj);
        var length = keys.length;
        var values = Array(length);
        for (var i = 0; i < length; i++) {
          values[i] = obj[keys[i]];
        }
        return values;
      };

      // Convert an object into a list of `[key, value]` pairs.
      _.pairs = function(obj) {
        var keys = _.keys(obj);
        var length = keys.length;
        var pairs = Array(length);
        for (var i = 0; i < length; i++) {
          pairs[i] = [keys[i], obj[keys[i]]];
        }
        return pairs;
      };

      // Invert the keys and values of an object. The values must be serializable.
      _.invert = function(obj) {
        var result = {};
        var keys = _.keys(obj);
        for (var i = 0, length = keys.length; i < length; i++) {
          result[obj[keys[i]]] = keys[i];
        }
        return result;
      };

      // Return a sorted list of the function names available on the object.
      // Aliased as `methods`
      _.functions = _.methods = function(obj) {
        var names = [];
        for (var key in obj) {
          if (_.isFunction(obj[key])) names.push(key);
        }
        return names.sort();
      };

      // Extend a given object with all the properties in passed-in object(s).
      _.extend = function(obj) {
        if (!_.isObject(obj)) return obj;
        var source, prop;
        for (var i = 1, length = arguments.length; i < length; i++) {
          source = arguments[i];
          for (prop in source) {
            if (hasOwnProperty.call(source, prop)) {
                obj[prop] = source[prop];
            }
          }
        }
        return obj;
      };

      // Return a copy of the object only containing the whitelisted properties.
      _.pick = function(obj, iteratee, context) {
        var result = {}, key;
        if (obj == null) return result;
        if (_.isFunction(iteratee)) {
          iteratee = createCallback(iteratee, context);
          for (key in obj) {
            var value = obj[key];
            if (iteratee(value, key, obj)) result[key] = value;
          }
        } else {
          var keys = concat.apply([], slice.call(arguments, 1));
          obj = new Object(obj);
          for (var i = 0, length = keys.length; i < length; i++) {
            key = keys[i];
            if (key in obj) result[key] = obj[key];
          }
        }
        return result;
      };

       // Return a copy of the object without the blacklisted properties.
      _.omit = function(obj, iteratee, context) {
        if (_.isFunction(iteratee)) {
          iteratee = _.negate(iteratee);
        } else {
          var keys = _.map(concat.apply([], slice.call(arguments, 1)), String);
          iteratee = function(value, key) {
            return !_.contains(keys, key);
          };
        }
        return _.pick(obj, iteratee, context);
      };

      // Fill in a given object with default properties.
      _.defaults = function(obj) {
        if (!_.isObject(obj)) return obj;
        for (var i = 1, length = arguments.length; i < length; i++) {
          var source = arguments[i];
          for (var prop in source) {
            if (obj[prop] === void 0) obj[prop] = source[prop];
          }
        }
        return obj;
      };

      // Create a (shallow-cloned) duplicate of an object.
      _.clone = function(obj) {
        if (!_.isObject(obj)) return obj;
        return _.isArray(obj) ? obj.slice() : _.extend({}, obj);
      };

      // Invokes interceptor with the obj, and then returns obj.
      // The primary purpose of this method is to "tap into" a method chain, in
      // order to perform operations on intermediate results within the chain.
      _.tap = function(obj, interceptor) {
        interceptor(obj);
        return obj;
      };

      // Internal recursive comparison function for `isEqual`.
      var eq = function(a, b, aStack, bStack) {
        // Identical objects are equal. `0 === -0`, but they aren't identical.
        // See the [Harmony `egal` proposal](http://wiki.ecmascript.org/doku.php?id=harmony:egal).
        if (a === b) return a !== 0 || 1 / a === 1 / b;
        // A strict comparison is necessary because `null == undefined`.
        if (a == null || b == null) return a === b;
        // Unwrap any wrapped objects.
        if (a instanceof _) a = a._wrapped;
        if (b instanceof _) b = b._wrapped;
        // Compare `[[Class]]` names.
        var className = toString.call(a);
        if (className !== toString.call(b)) return false;
        switch (className) {
          // Strings, numbers, regular expressions, dates, and booleans are compared by value.
          case '[object RegExp]':
          // RegExps are coerced to strings for comparison (Note: '' + /a/i === '/a/i')
          case '[object String]':
            // Primitives and their corresponding object wrappers are equivalent; thus, `"5"` is
            // equivalent to `new String("5")`.
            return '' + a === '' + b;
          case '[object Number]':
            // `NaN`s are equivalent, but non-reflexive.
            // Object(NaN) is equivalent to NaN
            if (+a !== +a) return +b !== +b;
            // An `egal` comparison is performed for other numeric values.
            return +a === 0 ? 1 / +a === 1 / b : +a === +b;
          case '[object Date]':
          case '[object Boolean]':
            // Coerce dates and booleans to numeric primitive values. Dates are compared by their
            // millisecond representations. Note that invalid dates with millisecond representations
            // of `NaN` are not equivalent.
            return +a === +b;
        }
        if (typeof a != 'object' || typeof b != 'object') return false;
        // Assume equality for cyclic structures. The algorithm for detecting cyclic
        // structures is adapted from ES 5.1 section 15.12.3, abstract operation `JO`.
        var length = aStack.length;
        while (length--) {
          // Linear search. Performance is inversely proportional to the number of
          // unique nested structures.
          if (aStack[length] === a) return bStack[length] === b;
        }
        // Objects with different constructors are not equivalent, but `Object`s
        // from different frames are.
        var aCtor = a.constructor, bCtor = b.constructor;
        if (
          aCtor !== bCtor &&
          // Handle Object.create(x) cases
          'constructor' in a && 'constructor' in b &&
          !(_.isFunction(aCtor) && aCtor instanceof aCtor &&
            _.isFunction(bCtor) && bCtor instanceof bCtor)
        ) {
          return false;
        }
        // Add the first object to the stack of traversed objects.
        aStack.push(a);
        bStack.push(b);
        var size, result;
        // Recursively compare objects and arrays.
        if (className === '[object Array]') {
          // Compare array lengths to determine if a deep comparison is necessary.
          size = a.length;
          result = size === b.length;
          if (result) {
            // Deep compare the contents, ignoring non-numeric properties.
            while (size--) {
              if (!(result = eq(a[size], b[size], aStack, bStack))) break;
            }
          }
        } else {
          // Deep compare objects.
          var keys = _.keys(a), key;
          size = keys.length;
          // Ensure that both objects contain the same number of properties before comparing deep equality.
          result = _.keys(b).length === size;
          if (result) {
            while (size--) {
              // Deep compare each member
              key = keys[size];
              if (!(result = _.has(b, key) && eq(a[key], b[key], aStack, bStack))) break;
            }
          }
        }
        // Remove the first object from the stack of traversed objects.
        aStack.pop();
        bStack.pop();
        return result;
      };

      // Perform a deep comparison to check if two objects are equal.
      _.isEqual = function(a, b) {
        return eq(a, b, [], []);
      };

      // Is a given array, string, or object empty?
      // An "empty" object has no enumerable own-properties.
      _.isEmpty = function(obj) {
        if (obj == null) return true;
        if (_.isArray(obj) || _.isString(obj) || _.isArguments(obj)) return obj.length === 0;
        for (var key in obj) if (_.has(obj, key)) return false;
        return true;
      };

      // Is a given value a DOM element?
      _.isElement = function(obj) {
        return !!(obj && obj.nodeType === 1);
      };

      // Is a given value an array?
      // Delegates to ECMA5's native Array.isArray
      _.isArray = nativeIsArray || function(obj) {
        return toString.call(obj) === '[object Array]';
      };

      // Is a given variable an object?
      _.isObject = function(obj) {
        var type = typeof obj;
        return type === 'function' || type === 'object' && !!obj;
      };

      // Add some isType methods: isArguments, isFunction, isString, isNumber, isDate, isRegExp.
      _.each(['Arguments', 'Function', 'String', 'Number', 'Date', 'RegExp'], function(name) {
        _['is' + name] = function(obj) {
          return toString.call(obj) === '[object ' + name + ']';
        };
      });

      // Define a fallback version of the method in browsers (ahem, IE), where
      // there isn't any inspectable "Arguments" type.
      if (!_.isArguments(arguments)) {
        _.isArguments = function(obj) {
          return _.has(obj, 'callee');
        };
      }

      // Optimize `isFunction` if appropriate. Work around an IE 11 bug.
      if (typeof /./ !== 'function') {
        _.isFunction = function(obj) {
          return typeof obj == 'function' || false;
        };
      }

      // Is a given object a finite number?
      _.isFinite = function(obj) {
        return isFinite(obj) && !isNaN(parseFloat(obj));
      };

      // Is the given value `NaN`? (NaN is the only number which does not equal itself).
      _.isNaN = function(obj) {
        return _.isNumber(obj) && obj !== +obj;
      };

      // Is a given value a boolean?
      _.isBoolean = function(obj) {
        return obj === true || obj === false || toString.call(obj) === '[object Boolean]';
      };

      // Is a given value equal to null?
      _.isNull = function(obj) {
        return obj === null;
      };

      // Is a given variable undefined?
      _.isUndefined = function(obj) {
        return obj === void 0;
      };

      // Shortcut function for checking if an object has a given property directly
      // on itself (in other words, not on a prototype).
      _.has = function(obj, key) {
        return obj != null && hasOwnProperty.call(obj, key);
      };

      // Utility Functions
      // -----------------

      // Run Underscore.js in *noConflict* mode, returning the `_` variable to its
      // previous owner. Returns a reference to the Underscore object.
      _.noConflict = function() {
        root._ = previousUnderscore;
        return this;
      };

      // Keep the identity function around for default iteratees.
      _.identity = function(value) {
        return value;
      };

      // Predicate-generating functions. Often useful outside of Underscore.
      _.constant = function(value) {
        return function() {
          return value;
        };
      };

      _.noop = function(){};

      _.property = function(key) {
        return function(obj) {
          return obj[key];
        };
      };

      // Returns a predicate for checking whether an object has a given set of `key:value` pairs.
      _.matches = function(attrs) {
        var pairs = _.pairs(attrs), length = pairs.length;
        return function(obj) {
          if (obj == null) return !length;
          obj = new Object(obj);
          for (var i = 0; i < length; i++) {
            var pair = pairs[i], key = pair[0];
            if (pair[1] !== obj[key] || !(key in obj)) return false;
          }
          return true;
        };
      };

      // Run a function **n** times.
      _.times = function(n, iteratee, context) {
        var accum = Array(Math.max(0, n));
        iteratee = createCallback(iteratee, context, 1);
        for (var i = 0; i < n; i++) accum[i] = iteratee(i);
        return accum;
      };

      // Return a random integer between min and max (inclusive).
      _.random = function(min, max) {
        if (max == null) {
          max = min;
          min = 0;
        }
        return min + Math.floor(Math.random() * (max - min + 1));
      };

      // A (possibly faster) way to get the current timestamp as an integer.
      _.now = Date.now || function() {
        return new Date().getTime();
      };

       // List of HTML entities for escaping.
      var escapeMap = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '`': '&#x60;'
      };
      var unescapeMap = _.invert(escapeMap);

      // Functions for escaping and unescaping strings to/from HTML interpolation.
      var createEscaper = function(map) {
        var escaper = function(match) {
          return map[match];
        };
        // Regexes for identifying a key that needs to be escaped
        var source = '(?:' + _.keys(map).join('|') + ')';
        var testRegexp = RegExp(source);
        var replaceRegexp = RegExp(source, 'g');
        return function(string) {
          string = string == null ? '' : '' + string;
          return testRegexp.test(string) ? string.replace(replaceRegexp, escaper) : string;
        };
      };
      _.escape = createEscaper(escapeMap);
      _.unescape = createEscaper(unescapeMap);

      // If the value of the named `property` is a function then invoke it with the
      // `object` as context; otherwise, return it.
      _.result = function(object, property) {
        if (object == null) return void 0;
        var value = object[property];
        return _.isFunction(value) ? object[property]() : value;
      };

      // Generate a unique integer id (unique within the entire client session).
      // Useful for temporary DOM ids.
      var idCounter = 0;
      _.uniqueId = function(prefix) {
        var id = ++idCounter + '';
        return prefix ? prefix + id : id;
      };

      // By default, Underscore uses ERB-style template delimiters, change the
      // following template settings to use alternative delimiters.
      _.templateSettings = {
        evaluate    : /<%([\s\S]+?)%>/g,
        interpolate : /<%=([\s\S]+?)%>/g,
        escape      : /<%-([\s\S]+?)%>/g
      };

      // When customizing `templateSettings`, if you don't want to define an
      // interpolation, evaluation or escaping regex, we need one that is
      // guaranteed not to match.
      var noMatch = /(.)^/;

      // Certain characters need to be escaped so that they can be put into a
      // string literal.
      var escapes = {
        "'":      "'",
        '\\':     '\\',
        '\r':     'r',
        '\n':     'n',
        '\u2028': 'u2028',
        '\u2029': 'u2029'
      };

      var escaper = /\\|'|\r|\n|\u2028|\u2029/g;

      var escapeChar = function(match) {
        return '\\' + escapes[match];
      };

      // JavaScript micro-templating, similar to John Resig's implementation.
      // Underscore templating handles arbitrary delimiters, preserves whitespace,
      // and correctly escapes quotes within interpolated code.
      // NB: `oldSettings` only exists for backwards compatibility.
      _.template = function(text, settings, oldSettings) {
        if (!settings && oldSettings) settings = oldSettings;
        settings = _.defaults({}, settings, _.templateSettings);

        // Combine delimiters into one regular expression via alternation.
        var matcher = RegExp([
          (settings.escape || noMatch).source,
          (settings.interpolate || noMatch).source,
          (settings.evaluate || noMatch).source
        ].join('|') + '|$', 'g');

        // Compile the template source, escaping string literals appropriately.
        var index = 0;
        var source = "__p+='";
        text.replace(matcher, function(match, escape, interpolate, evaluate, offset) {
          source += text.slice(index, offset).replace(escaper, escapeChar);
          index = offset + match.length;

          if (escape) {
            source += "'+\n((__t=(" + escape + "))==null?'':_.escape(__t))+\n'";
          } else if (interpolate) {
            source += "'+\n((__t=(" + interpolate + "))==null?'':__t)+\n'";
          } else if (evaluate) {
            source += "';\n" + evaluate + "\n__p+='";
          }

          // Adobe VMs need the match returned to produce the correct offest.
          return match;
        });
        source += "';\n";

        // If a variable is not specified, place data values in local scope.
        if (!settings.variable) source = 'with(obj||{}){\n' + source + '}\n';

        source = "var __t,__p='',__j=Array.prototype.join," +
          "print=function(){__p+=__j.call(arguments,'');};\n" +
          source + 'return __p;\n';

        try {
          var render = new Function(settings.variable || 'obj', '_', source);
        } catch (e) {
          e.source = source;
          throw e;
        }

        var template = function(data) {
          return render.call(this, data, _);
        };

        // Provide the compiled source as a convenience for precompilation.
        var argument = settings.variable || 'obj';
        template.source = 'function(' + argument + '){\n' + source + '}';

        return template;
      };

      // Add a "chain" function. Start chaining a wrapped Underscore object.
      _.chain = function(obj) {
        var instance = _(obj);
        instance._chain = true;
        return instance;
      };

      // OOP
      // ---------------
      // If Underscore is called as a function, it returns a wrapped object that
      // can be used OO-style. This wrapper holds altered versions of all the
      // underscore functions. Wrapped objects may be chained.

      // Helper function to continue chaining intermediate results.
      var result = function(obj) {
        return this._chain ? _(obj).chain() : obj;
      };

      // Add your own custom functions to the Underscore object.
      _.mixin = function(obj) {
        _.each(_.functions(obj), function(name) {
          var func = _[name] = obj[name];
          _.prototype[name] = function() {
            var args = [this._wrapped];
            push.apply(args, arguments);
            return result.call(this, func.apply(_, args));
          };
        });
      };

      // Add all of the Underscore functions to the wrapper object.
      _.mixin(_);

      // Add all mutator Array functions to the wrapper.
      _.each(['pop', 'push', 'reverse', 'shift', 'sort', 'splice', 'unshift'], function(name) {
        var method = ArrayProto[name];
        _.prototype[name] = function() {
          var obj = this._wrapped;
          method.apply(obj, arguments);
          if ((name === 'shift' || name === 'splice') && obj.length === 0) delete obj[0];
          return result.call(this, obj);
        };
      });

      // Add all accessor Array functions to the wrapper.
      _.each(['concat', 'join', 'slice'], function(name) {
        var method = ArrayProto[name];
        _.prototype[name] = function() {
          return result.call(this, method.apply(this._wrapped, arguments));
        };
      });

      // Extracts the result from a wrapped and chained object.
      _.prototype.value = function() {
        return this._wrapped;
      };

      // AMD registration happens at the end for compatibility with AMD loaders
      // that may not enforce next-turn semantics on modules. Even though general
      // practice for AMD registration is to be anonymous, underscore registers
      // as a named module because, like jQuery, it is a base library that is
      // popular enough to be bundled in a third party lib, but not be part of
      // an AMD load request. Those cases could generate an error when an
      // anonymous define() is called outside of a loader request.
      if (typeof define === 'function' && define.amd) {
        define('underscore', [], function() {
          return _;
        });
      }
    }.call(this));

    //include "lib/underscore.string.js"

        //global variable for History stack.
        //This is for the on 'settle' event for mobile devices
        window.isPopState = false;

        var isMobile = {
            Android: function() { return /Android/i.test(navigator.userAgent); },
            iPhone: function() { return /iPhone|iPod/i.test(navigator.userAgent); },
            iPad: function() { return /iPad/i.test(navigator.userAgent); },
            Windows: function() { return /IEMobile/i.test(navigator.userAgent); },
            any: function() { return (isMobile.Android() || isMobile.iPhone() || isMobile.Windows()); }
        };

        function pad(n, width, z) {
            z = z || '0';
            n = n + '';
            return n.length >= width ? n : new Array(width - n.length + 1).join(z) + n;
        }

        window.currentBreakpoint = false;
        function setCurrentBreakpoint() {

            var windowWidth = $(window).width(),
                windowHeight = $(window).height(),
                newBreakpoint = false;

            if(windowWidth <= 767) {
                newBreakpoint = 'xs';
            } else if(windowWidth <= 991) {
                newBreakpoint = 'sm';
            } else if(windowWidth <= 1199 && windowHeight <= 768) {
                newBreakpoint = 'ipad-landscape';
            } else if(windowWidth <= 1199) {
                newBreakpoint = 'md';
            } else {
                newBreakpoint = 'lg';
            }

            // trigger change
            if(newBreakpoint != window.currentBreakpoint) {
                window.currentBreakpoint = newBreakpoint;
                $(document).trigger('breakpointChange');
            }

            window.currentBreakpoint = newBreakpoint;

            //console.log(window.currentBreakpoint);

        }

        // RESPONSIVE BREAKPOINT
        jQuery(document).ready(function($) {
        
            setCurrentBreakpoint();
            $(window).resize(setCurrentBreakpoint);

        });

        function popStateHistoryHandler(self) {
            var hash = location.hash;
            var page = hash.split('page/').pop();

            page = (! page.length) ? 0 : parseInt(page);

            if(self.Book.displayMode == 'flip') {

                self.Book.goToPage(page);
            }
            else {
                
                self.slider.select(page);
            }
        }

        function pushHistoryStack(index) {
            //console.log("pushing on to history stack");
            if(Modernizr.history) {
                history.pushState(null, null, "#page/" + index);
            }
        }

        function chunkArray(srcArray, size) {
            var input = srcArray.slice(), output = [];
            while (input.length > 0) output.push(input.splice(0, size));
            return output;
        }

        //Fresco intercepts other javascript and prevents it when gallery is defined inline
        //Need to use inline onClick function
        function trackFrescoOpen(galleryTitle) {
             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Gallery', 'event_action' : 'Open', 'event_label' : 'Open ' + galleryTitle + ' - Page ' + eBrochure.Book.rightIndex});

            stopAllAudio();
        }

        function stopIframeVideo(currentClass) {

            var videos = $('.page-iframe-video');

            if(videos.length) {
                videos.each(function() {

                    var v = $(this);

                    //Prevent the current slide (mobile) / spread from reloading any videos on current page
                    if(! v.parents(currentClass).length) {

                        var src = v.attr('src');

                        v.attr('src', '');

                        v.attr('src', src);
                    }
                });
            }
        }

        function stopAllAudio() {

            if($('audio').length) {
                $.each($('audio'), function () {
                    this.pause();

                    //IE encounters error if audio is already at time 0
                    if(this.currentTime !== 0) {
                        this.currentTime = 0;
                    }

                    this.isplaying = false;
                });
            }
        }



    /* E-Brochure Source */


    (function init($, window, document, undefined) {
        /**
         * Plugin constructor method
         * @param options Object containing options, overrides default options
         * @return {*}
         */
        $.fn.eBrochure = function (options) {
            //entry point
            return this.each(function () {
                var eBrochure = new Main();
                eBrochure.init(options, this);
            });
        };

    //    $.fn.eBrochure.goToPage = function (page) {
    //        if(this.FlipBook.Book)
    //            this.FlipBook.Book.goToPage(page);
    //    };

        // DEFAULT OPTIONS
        $.fn.eBrochure.options = {

            // ebrochure info
            ebURL : '',
            ebClient : '',
            ebTitle : '',

            //stylesheet for the plugin, default:included in the html
            css:"",

            //pdf file  - not supported
            pdf:"",

            //array of page objects - this must be passed to plugin constructor
            pages:[],

            assets:{
                preloader:"images/preloader.jpg",
                left:"images/left.png",
                overlay:"images/overlay.jpg"
            },

            //page that will be displayed when the book starts
            startPage:1,

            //book default settings
            pageWidth:1000,
            pageHeight:1414,
            thumbnailWidth:200,
            thumbnailHeight:284,

            //menu buttons
            currentPage:true,
            btnNext:true,
            btnPrev:true,
            btnZoomIn:true,
            btnZoomOut:true,
            btnToc:true,
            btnShare:true,
            btnFullscreen:true,

            // download button
            btnDownload:true,
            btnDownloadURL:false,

            // social/share buttons
            btnStaf:true,
            btnFB:true,
            btnTW:true,        

            //flip animation type; can be "2d" or "3d"
            flipType:'3d',

            zoom:.95,
            zoomMin:.7,
            zoomMax:6,

            //flip animation parameters
            time1:500,
            transition1:'easeInQuad',
            time2:600,
            transition2:'easeOutQuad',

            //social share buttons -  if value is "" the button will not be displayed
            social:[],


            //WebGL settings
            webgl:false,

            //web gl 3d settings
            cameraDistance:2500,

            pan:0,
            panMax:5,
            panMin:-5,
            tilt:0,
            tiltMax:0,
            tiltMin:-60,

            //book
            bookX:0,
            bookY:0,
            bookZ:0,

        };

        window.prefixClass = function(className) {
            return 'eb-' + className;
        };

        /**
         *
         * @constructor
         */
        var Main = function (){

        };
        /**
         * Object prototype
         * @type {Object}
         */
        Main.prototype = {

            init:function(options,elem){
                /**
                 * local variables
                 */
                var self = this;
                self.elem = elem;
                self.$elem = $(elem);
                self.options = {};

                var dummyStyle = document.createElement('div').style,
                    vendor = (function () {
                        var vendors = 't,webkitT,MozT,msT,OT'.split(','),
                            t,
                            i = 0,
                            l = vendors.length;

                        for (; i < l; i++) {
                            t = vendors[i] + 'ransform';
                            if (t in dummyStyle) {
                                return vendors[i].substr(0, vendors[i].length - 1);
                            }
                        }
                        return false;
                    })(),
                    prefixStyle = function (style) {
                        if (vendor === '') return style;

                        style = style.charAt(0).toUpperCase() + style.substr(1);
                        return vendor + style;
                    },

                    isAndroid = (/android/gi).test(navigator.appVersion),
                    isIDevice = (/iphone|ipad/gi).test(navigator.appVersion),
                    isTouchPad = (/hp-tablet/gi).test(navigator.appVersion),
                    has3d = prefixStyle('perspective') in dummyStyle,
                    hasTouch = 'ontouchstart' in window && !isTouchPad,
                    RESIZE_EV = 'onorientationchange' in window ? 'orientationchange' : 'resize',
                    //CLICK_EV = hasTouch ? 'touchend' : 'click',
                    CLICK_EV = 'click',
                    START_EV = hasTouch ? 'touchstart' : 'mousedown',
                    MOVE_EV = hasTouch ? 'touchmove' : 'mousemove',
                    END_EV = hasTouch ? 'touchend' : 'mouseup',
                    CANCEL_EV = hasTouch ? 'touchcancel' : 'mouseup',
                    transform = prefixStyle('transform'),
                    perspective = prefixStyle('perspective'),
                    transition = prefixStyle('transition'),
                    transitionProperty = prefixStyle('transitionProperty'),
                    transitionDuration = prefixStyle('transitionDuration'),
                    transformOrigin = prefixStyle('transformOrigin'),
                    transformStyle = prefixStyle('transformStyle'),
                    transitionTimingFunction = prefixStyle('transitionTimingFunction'),
                    transitionDelay = prefixStyle('transitionDelay'),
                    backfaceVisibility = prefixStyle('backfaceVisibility')
                    ;

                /**
                 * Global variables
                 */
                self.has3d = has3d;
                self.hasWebGl  = Detector.webgl;
                self.hasTouch = hasTouch;
                self.RESIZE_EV = RESIZE_EV;
                self.CLICK_EV = CLICK_EV;
                self.START_EV = START_EV;
                self.MOVE_EV = MOVE_EV;
                self.END_EV = END_EV;
                self.CANCEL_EV = CANCEL_EV;
                self.transform = transform;
                self.transitionProperty = transitionProperty;
                self.transitionDuration = transitionDuration;
                self.transformOrigin = transformOrigin;
                self.transitionTimingFunction = transitionTimingFunction;
                self.transitionDelay = transitionDelay;
                self.perspective = perspective;
                self.transformStyle = transformStyle;
                self.transition = transition;
                self.backfaceVisibility = backfaceVisibility;

                //default options are overridden by options object passed to plugin constructor
                self.options = $.extend({}, $.fn.eBrochure.options, options);
                self.options.main = self;
                self.p = false;

                self.options.css == "" ? self.start() : self.loadCSS(self.options.css);

            },

            /**
             * start everything, after we have options
             */
            start:function (){

                var self = this;

                this.started = true;
                this.createBook();
                this.Book.updateVisiblePages();

                //this.createMenu();
                this.initHistoryStack();
                this.activateUI();
                
                if(this.options.currentPage){
                    this.createCurrentPage();
                    this.updateCurrentPage();
                }
                //this.createThumbs();

                this.resize();

                window.eBrochure = this;

            },

            loadCSS:function(url){

                $('#eBrochureCSS').remove();
                var self = this;
                //append css to head tag
                $('<link rel="stylesheet" type="text/css" href="'+url+'" id="eBrochureCSS" />').appendTo("head");
                //wait for css to load
                $.ajax({
                    url:url,
                    success:function(data){
                        //css is loaded
                        //start the app
                        self.start();
                    }
                })
            },

            /**
             * create the book
             */
            createBook : function () {
                var self = this;

                //console.log(self.options.pages);

                //if(self.options.pages.length % 2 != 0)
                //    alert('Number of pages must be even (2,4,6...)');

                self.wrapper = $(document.createElement('div'))
                    .addClass(prefixClass('main-wrapper'))
                ;
                self.bookLayer = $(document.createElement('div'))
                    .addClass(prefixClass('book-layer'))
                    .appendTo(self.wrapper)
                ;
                self.bookLayer[0].style[self.transformOrigin] = '100% 100%';

                self.book = $(document.createElement('div'))
                    .addClass('book')
                    .appendTo(self.bookLayer)
                ;

                self.wrapper.appendTo(self.$elem);

                //self.options.onTurnPageComplete = self.onTurnPageComplete;
                if(!self.has3d)
                    self.options.flipType = '2d';
                //WebGL mode
                if(self.options.webgl && self.hasWebGl){
                    var bookOptions = self.options;
                    bookOptions.pagesArr = self.options.pages;
                    bookOptions.scroll = self.scroll;
                    bookOptions.parent = self;
                    self.Book = new FLIPBOOK.BookWebGL(self.book[0], bookOptions);
                    self.webglMode = true;
                }else{

                    self.Book = new FLIPBOOK.Book(self.book[0], self.options);

                    if(self.Book.displayMode == 'flip') {

                        self.scroll = new iScroll(self.bookLayer[0], {
                            zoomMin:self.options.zoomMin,
                            zoomMax:self.options.zoomMax,
                            keepInCenterH:true,
                            keepInCenterV:true,
                            bounce:false,
                            momentum: false,
                            handleClick: false
                        });

                    } else {

                        var w = $(window),
                            wrap = $(self.Book.wrapper);

                        function setScale(element, value) {
                            element.style["webkitTransform"] = value;
                            element.style["mozTransform"] = value;
                            element.style["msTransform"] = value;
                            element.style["oTransform"] = value;
                            element.style["transform"] = value;
                        }

                        function setPageWrapSize() {

                            var wrapSize = {
                                width: wrap.width(),
                                height: wrap.height()
                            };

                            $('.' + prefixClass('page-wrap')).css(wrapSize);

                            // determine orientation
                            if(wrapSize.width > wrapSize.height || wrapSize.width == wrapSize.height) {
                                wrapSize.o = 'L';
                            } else {
                                wrapSize.o = 'P';
                            }

                            // determine edge to resize

                            var pageSize = {
                                width: self.options.pageWidth,
                                height: self.options.pageHeight
                            };

                            if(pageSize.width > pageSize.height || pageSize.width == pageSize.height) {
                                pageSize.o = 'L';
                            } else {
                                pageSize.o = 'P';
                            }

                            var paddingX = 30,
                                paddingY = 0;

                            if( (wrapSize.o == 'L' && pageSize.o == 'P') ) {

                                // scale height
                                pageSize.scale = (wrapSize.height - paddingY) / pageSize.height;

                            } else if( (wrapSize.o == 'P' && pageSize.o == 'L') ) {

                                // scale height
                                pageSize.scale = (wrapSize.width - paddingX) / pageSize.width;

                            } else {

                                // scale height
                                pageSize.scale = (wrapSize.width - paddingX) / pageSize.width;

                                // check if resulting height will be too high
                                if( (pageSize.height * pageSize.scale) > (wrapSize.height - paddingY) ) {
                                    pageSize.scale = (wrapSize.height - paddingY) / pageSize.height;
                                }

                            }

                            $('.' + prefixClass('page')).css({
                                transform: 'scale(' + pageSize.scale + ')'
                            });

                        }

                        // wrap pages in div
                        $.each(self.Book.pages, function(i, page) {

                            var pageWrap = $('<div class="' + prefixClass('page-wrap') + '"></div>');

                            $(page.wrapper).wrap(pageWrap);

                        });

                        setPageWrapSize();
                        w.resize(setPageWrapSize);

                        self.slider = new Flickity('#eBrochure', {
                            contain: true,
                            prevNextButtons: false,
                            pageDots: false
                        });

                        $('#eBrochure').on('settle', function() {

                            var index = self.slider.selectedIndex;

                            stopAllAudio();
                            stopIframeVideo('.is-selected');

                            self.Book.setCurrentPage(index);

                            var isFirst = (index == 0);
                            var isLast = (self.Book.pages.length == index || self.Book.pages.length-1 == index);

                            $('body').removeClass('first-page last-page');
                            if(isFirst) $('body').addClass('first-page');
                            if(isLast) $('body').addClass('last-page');

                            //Don't add to history stack if settle came from browser navigation
                            if(! window.isPopState && Modernizr.history) {
                                pushHistoryStack(index);
                            }

                            window.isPopState = false;

                        });

                    }

                    self.webglMode = false;
                }

                self.Book.goToPage(Number(self.options.startPage)-1);

                $(window).resize(function () {
                    self.resize();
                });

                self.Zoom = new FLIPBOOK.Zoom(self.options);
                self.Thumbs = new FLIPBOOK.Thumbs(self.options);

            },

            gaTrackEvent : function(event, action) {
                var self = this;
                //console.log('Cur page: ' + self.Book.rightIndex);
                _gaq.push(['_trackEvent', self.options.ebClient + " - " + self.options.ebTitle, event, "Page "+self.Book.rightIndex+" - "+ action]);
            },

            gaTrackGlobalEvent : function(event, action) {
                var self = this;
                //console.log('Cur page: ' + self.Book.rightIndex);
                _gaq.push(['_trackEvent', self.options.ebClient + " - " + self.options.ebTitle, event, "Global - " + action]);
            },

            /**
             * Initialise History stack
             */

            initHistoryStack : function(self) {

                if(Modernizr.history) {
                    var self = this;

                    popStateHistoryHandler(self);

                    $(window).on("popstate", function(e) {
                        window.isPopState = true;
                        popStateHistoryHandler(self);

                        //Turn off popstate at the end of goToPage and settle.
                        //Flickity settle has a delay, so cannot call isPopState=false here

                    });
                }
            },

            /**
             * create menu
             */

            activateUI: function(self) {
                var self = this;

                // Next Page
                $(document).on('click', '.eb-action-next-page', function(e) {
                    e.preventDefault();
                     // 2020-10 Events tracking - OK
                    gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'Next Page - Page ' + eBrochure.Book.rightIndex});
                    self.Book.nextPage();
                    
                });

                  
                 
                $(document).on('click', '.eb-action-prev-page', function(e) {
                    e.preventDefault();
                     // 2020-10 Events tracking - OK
                    gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'Previous Page - Page ' + eBrochure.Book.rightIndex});
                    self.Book.prevPage();
                     
                });

                // Fullscreen
                $(document).on('click', '.eb-action-toggle-fullscreen', function(e) {
                    e.preventDefault();
                   // 2020-10 Events tracking - OK
                    gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'Fullscreen - Page ' + eBrochure.Book.rightIndex});
                    self.toggleExpand();
                });

            },

            createCurrentPage : function(){
                var self = this;
                this.currentPage =  $(document.createElement('input'))
                    .addClass(prefixClass('current-page'))
                    .attr('type', 'text')
                    .appendTo(this.wrapper)
                    .keypress(function (e) { //keyup does not allow preventDefault(). IE was opening first menu item
                        if (e.keyCode == 13) {
                            e.preventDefault();  

                            var value = parseInt($(this).val())-1;
                            self.updateCurrentPage();
                            self.Book.goToPage(value);
                            $(this).blur();
                        }
                    })
                    .focus(function(e){
                        $(this).val("");
                    })
                    .focusout(function(e){
                        var value = parseInt($(this).val())-1;
                        self.updateCurrentPage();
                        //self.Book.goToPage(value);
                    })
                ;
            },

            updateCurrentPage : function(){
                if(typeof this.currentPage === 'undefined') return;

                var text, rightIndex = this.Book.rightIndex, pagesLength = this.webglMode ? this.Book.pages.length*2 : this.Book.pages.length;
                var sep1 = '/', sep2 = ' of ';

                if(this.Book.displayMode == 'flip') {

                    if (rightIndex == 0) {
                        text = "1" + sep2 + String(pagesLength);
                    } else if (rightIndex == pagesLength) {
                        text = String(pagesLength) + sep2 + String(pagesLength);
                    }
                    else {
                        text = String(rightIndex) + sep1 + String(rightIndex + 1) + sep2 + String(pagesLength);
                    }

                } else if(this.Book.displayMode == 'single') {

                    text = String(rightIndex + 1) + sep2 + String(pagesLength);

                }

                //if(this.p && this.options.pages.length != 24 && this.options.pages.length != 8) this.Book.rightIndex = 0;

                //console.log(text);

                this.currentPage.val(text);
                setTimeout(function() {
                    callCounterFunction(rightIndex); // added by DN.
                    if (rightIndex + 1 <= pagesLength) {
                        callCounterFunction(rightIndex + 1);
                    }
                }, 500);
                
                
                //this.currentPage.blur();
                //this.currentPage.attr('size', this.currentPage.val().length);

            },

            /**
             * page turn is completed, update what is needed
             */

            turnPageComplete:function () {
                this.animating = false;
                this.updateCurrentPage();
            },

            /**
             * update book size
             */

            resize:function(){

                var blw = this.bookLayer.width(),
                    blh = this.bookLayer.height(),
                    bw = this.book.width(),
                    bh = this.book.height();

                var self = this;
                if(blw == 0 || blh == 0 || bw == 0 || bh == 0){
                    setTimeout(function(){
                        self.resize();
                    }, 1000);
                    return;
                }

                if(blw/blh >= bw/bh){
                    this.fitToHeight(true);
                }
                else{
                    this.fitToWidth(true);
                }
                

                //center the menu
                if(this.options.btnShare){
                    var sharrBtnX = this.btnShare.offset().left;
                    var bookLayerX = this.bookLayer.offset().left;
                    this.shareButtons.css('left',String(sharrBtnX-bookLayerX)+'px');
                }
            },

            /**
             * fit book to screen height
             * @param resize
             */

            fitToHeight: function (resize) {
                var x= this.bookLayer.height();
                var y= this.book.height();
                if(resize) this.ratio = x/y;
                this.fit(this.ratio, resize);
            },

            /**
             * fit book to screen width
             * @param resize
             */

            fitToWidth: function (resize) {
                var x= this.bookLayer.width();
                var y= this.book.width();
                if(resize) this.ratio = x/y;
                this.fit(this.ratio, resize);
            },

            /**
             * resize book by zooming it with iscroll
             * @param r
             * @param resize
             */

            fit: function(r, resize) {

                if(this.Book.displayMode == 'flip') {

                    if(!this.webglMode){
                        r = resize ? this.ratio : this.scroll.scale;
                        if (resize){
        
                            this.scroll.options.zoomMin = r *this.options.zoomMin;
                            this.scroll.options.zoomMax = r *this.options.zoomMax;
                        }
                        this.scroll.zoom(this.bookLayer.width()/2,this.bookLayer.height()/2,r *this.options.zoom,0);
                    }

                }

            },

            /**
             * toggle full screen
             */

            toggleExpand : function() {
                if (THREEx.FullScreen.available()) {
                    if (THREEx.FullScreen.activated()) {
                        THREEx.FullScreen.cancel();
                    }
                    else {
                        THREEx.FullScreen.request();
                    }
                }
            },

        };

            //easign functions
        $.extend($.easing,
            {
                def: 'easeOutQuad',
                swing: function (x, t, b, c, d) {
                    //alert($.easing.default);
                    return $.easing[$.easing.def](x, t, b, c, d);
                },
                easeInQuad: function (x, t, b, c, d) {
                    return c*(t/=d)*t + b;
                },
                easeOutQuad: function (x, t, b, c, d) {
                    return -c *(t/=d)*(t-2) + b;
                },
                easeInOutQuad: function (x, t, b, c, d) {
                    if ((t/=d/2) < 1) return c/2*t*t + b;
                    return -c/2 * ((--t)*(t-2) - 1) + b;
                },
                easeInCubic: function (x, t, b, c, d) {
                    return c*(t/=d)*t*t + b;
                },
                easeOutCubic: function (x, t, b, c, d) {
                    return c*((t=t/d-1)*t*t + 1) + b;
                },
                easeInOutCubic: function (x, t, b, c, d) {
                    if ((t/=d/2) < 1) return c/2*t*t*t + b;
                    return c/2*((t-=2)*t*t + 2) + b;
                },
                easeInQuart: function (x, t, b, c, d) {
                    return c*(t/=d)*t*t*t + b;
                },
                easeOutQuart: function (x, t, b, c, d) {
                    return -c * ((t=t/d-1)*t*t*t - 1) + b;
                },
                easeInOutQuart: function (x, t, b, c, d) {
                    if ((t/=d/2) < 1) return c/2*t*t*t*t + b;
                    return -c/2 * ((t-=2)*t*t*t - 2) + b;
                },
                easeInQuint: function (x, t, b, c, d) {
                    return c*(t/=d)*t*t*t*t + b;
                },
                easeOutQuint: function (x, t, b, c, d) {
                    return c*((t=t/d-1)*t*t*t*t + 1) + b;
                },
                easeInOutQuint: function (x, t, b, c, d) {
                    if ((t/=d/2) < 1) return c/2*t*t*t*t*t + b;
                    return c/2*((t-=2)*t*t*t*t + 2) + b;
                },
                easeInSine: function (x, t, b, c, d) {
                    return -c * Math.cos(t/d * (Math.PI/2)) + c + b;
                },
                easeOutSine: function (x, t, b, c, d) {
                    return c * Math.sin(t/d * (Math.PI/2)) + b;
                },
                easeInOutSine: function (x, t, b, c, d) {
                    return -c/2 * (Math.cos(Math.PI*t/d) - 1) + b;
                },
                easeInExpo: function (x, t, b, c, d) {
                    return (t==0) ? b : c * Math.pow(2, 10 * (t/d - 1)) + b;
                },
                easeOutExpo: function (x, t, b, c, d) {
                    return (t==d) ? b+c : c * (-Math.pow(2, -10 * t/d) + 1) + b;
                },
                easeInOutExpo: function (x, t, b, c, d) {
                    if (t==0) return b;
                    if (t==d) return b+c;
                    if ((t/=d/2) < 1) return c/2 * Math.pow(2, 10 * (t - 1)) + b;
                    return c/2 * (-Math.pow(2, -10 * --t) + 2) + b;
                },
                easeInCirc: function (x, t, b, c, d) {
                    return -c * (Math.sqrt(1 - (t/=d)*t) - 1) + b;
                },
                easeOutCirc: function (x, t, b, c, d) {
                    return c * Math.sqrt(1 - (t=t/d-1)*t) + b;
                },
                easeInOutCirc: function (x, t, b, c, d) {
                    if ((t/=d/2) < 1) return -c/2 * (Math.sqrt(1 - t*t) - 1) + b;
                    return c/2 * (Math.sqrt(1 - (t-=2)*t) + 1) + b;
                },
                easeInElastic: function (x, t, b, c, d) {
                    var s=1.70158;var p=0;var a=c;
                    if (t==0) return b;  if ((t/=d)==1) return b+c;  if (!p) p=d*.3;
                    if (a < Math.abs(c)) { a=c; var s=p/4; }
                    else var s = p/(2*Math.PI) * Math.asin (c/a);
                    return -(a*Math.pow(2,10*(t-=1)) * Math.sin( (t*d-s)*(2*Math.PI)/p )) + b;
                },
                easeOutElastic: function (x, t, b, c, d) {
                    var s=1.70158;var p=0;var a=c;
                    if (t==0) return b;  if ((t/=d)==1) return b+c;  if (!p) p=d*.3;
                    if (a < Math.abs(c)) { a=c; var s=p/4; }
                    else var s = p/(2*Math.PI) * Math.asin (c/a);
                    return a*Math.pow(2,-10*t) * Math.sin( (t*d-s)*(2*Math.PI)/p ) + c + b;
                },
                easeInOutElastic: function (x, t, b, c, d) {
                    var s=1.70158;var p=0;var a=c;
                    if (t==0) return b;  if ((t/=d/2)==2) return b+c;  if (!p) p=d*(.3*1.5);
                    if (a < Math.abs(c)) { a=c; var s=p/4; }
                    else var s = p/(2*Math.PI) * Math.asin (c/a);
                    if (t < 1) return -.5*(a*Math.pow(2,10*(t-=1)) * Math.sin( (t*d-s)*(2*Math.PI)/p )) + b;
                    return a*Math.pow(2,-10*(t-=1)) * Math.sin( (t*d-s)*(2*Math.PI)/p )*.5 + c + b;
                },
                easeInBack: function (x, t, b, c, d, s) {
                    if (s == undefined) s = 1.70158;
                    return c*(t/=d)*t*((s+1)*t - s) + b;
                },
                easeOutBack: function (x, t, b, c, d, s) {
                    if (s == undefined) s = 1.70158;
                    return c*((t=t/d-1)*t*((s+1)*t + s) + 1) + b;
                },
                easeInOutBack: function (x, t, b, c, d, s) {
                    if (s == undefined) s = 1.70158;
                    if ((t/=d/2) < 1) return c/2*(t*t*(((s*=(1.525))+1)*t - s)) + b;
                    return c/2*((t-=2)*t*(((s*=(1.525))+1)*t + s) + 2) + b;
                },
                easeInBounce: function (x, t, b, c, d) {
                    return c - $.easing.easeOutBounce (x, d-t, 0, c, d) + b;
                },
                easeOutBounce: function (x, t, b, c, d) {
                    if ((t/=d) < (1/2.75)) {
                        return c*(7.5625*t*t) + b;
                    } else if (t < (2/2.75)) {
                        return c*(7.5625*(t-=(1.5/2.75))*t + .75) + b;
                    } else if (t < (2.5/2.75)) {
                        return c*(7.5625*(t-=(2.25/2.75))*t + .9375) + b;
                    } else {
                        return c*(7.5625*(t-=(2.625/2.75))*t + .984375) + b;
                    }
                },
                easeInOutBounce: function (x, t, b, c, d) {
                    if (t < d/2) return $.easing.easeInBounce (x, t*2, 0, c, d) * .5 + b;
                    return $.easing.easeOutBounce (x, t*2-d, 0, c, d) * .5 + c*.5 + b;
                }
            });

    })(jQuery, window, document)


    /**
     * @author alteredq / http://alteredqualia.com/
     * @author mr.doob / http://mrdoob.com/
     */

    Detector = {

        canvas: !! window.CanvasRenderingContext2D,
        webgl: ( function () { try { return !! window.WebGLRenderingContext && !! document.createElement( 'canvas' ).getContext( 'experimental-webgl' ); } catch( e ) { return false; } } )(),
        workers: !! window.Worker,
        fileapi: window.File && window.FileReader && window.FileList && window.Blob,

        getWebGLErrorMessage: function () {

            var element = document.createElement( 'div' );
            element.id = 'webgl-error-message';
            element.style.fontFamily = 'monospace';
            element.style.fontSize = '13px';
            element.style.fontWeight = 'normal';
            element.style.textAlign = 'center';
            element.style.background = '#fff';
            element.style.color = '#000';
            element.style.padding = '1.5em';
            element.style.width = '400px';
            element.style.margin = '5em auto 0';

            if ( ! this.webgl ) {

                element.innerHTML = window.WebGLRenderingContext ? [
                    'Your graphics card does not seem to support <a href="http://khronos.org/webgl/wiki/Getting_a_WebGL_Implementation" style="color:#000">WebGL</a>.<br />',
                    'Find out how to get it <a href="http://get.webgl.org/" style="color:#000">here</a>.'
                ].join( '\n' ) : [
                    'Your browser does not seem to support <a href="http://khronos.org/webgl/wiki/Getting_a_WebGL_Implementation" style="color:#000">WebGL</a>.<br/>',
                    'Find out how to get it <a href="http://get.webgl.org/" style="color:#000">here</a>.'
                ].join( '\n' );

            }

            return element;

        },

        addGetWebGLMessage: function ( parameters ) {

            var parent, id, element;

            parameters = parameters || {};

            parent = parameters.parent !== undefined ? parameters.parent : document.body;
            id = parameters.id !== undefined ? parameters.id : 'oldie';

            element = Detector.getWebGLErrorMessage();
            element.id = id;

            parent.appendChild( element );

        }

    };

    var FLIPBOOK = FLIPBOOK || {};

    /**
     *
     * @param el  container for the book
     * @param options
     * @constructor
     */
    FLIPBOOK.Book = function (el, options) {
        /**
         * local variables
         */
        var self = this, i,main = options.main ;
        this.main = options.main;
        this.hasTouch = main.hasTouch;
        this.perspective = main.perspective;
        this.transform = main.transform;
        this.transformOrigin = main.transformOrigin;
        this.transformStyle = main.transformStyle;
        this.transition = main.transition;
        this.transitionDuration = main.transitionDuration;
        this.transitionDelay = main.transitionDelay;
        this.transitionProperty = main.transitionProperty;
        this.backfaceVisibility = main.backfaceVisibility;

        this.wrapper = typeof el == 'object' ? el : document.getElementById(el);

        $(this.wrapper).addClass(prefixClass('book')).attr('id', 'eBrochure');

        // Default options
        this.options = {
            flipType: '2d',
            displayMode: (isMobile.any()) ? 'single' : 'flip'
            //displayMode: 'single'
        };

        // User defined options
        for (i in options) this.options[i] = options[i];
        this.pages = [];
        this.pageWidth = this.options.pageWidth;
        this.pageHeight = this.options.pageHeight;
        this.animating = false;
        this.rightIndex = 0;

        this.flipType = this.options.flipType;
        this.displayMode = this.options.displayMode;

        $('body').addClass('display-' + this.displayMode);
        $(this.wrapper).addClass('display-' + this.displayMode);

        var s = this.wrapper.style;

        if(this.displayMode == 'flip') {
            var bookWidth = (this.displayMode == 'flip') ? this.pageWidth*2 : this.pageWidth;
            s.width = String(bookWidth) + 'px';
            s.height = String(this.pageHeight) + 'px';
        }

        //add bitmap pages
        var point1, point2;

        var spread = 0;
        for ( i = 0; i < self.options.pages.length; i++) {
            this.addPage(i, spread);
            if( (i+1) % 2 != 0 ) spread = spread + 2;
        }

        // pre-load pages
        this.pages[0].loadPage();
        this.pages[1].loadPage();
        if(this.pages.length > 2) this.pages[2].loadPage();

        this.updateVisiblePages();

        //disable page scrolling
        $(this.wrapper).on('DOMMouseScroll',function(e){e.preventDefault();});
        $(this.wrapper).on('mousewheel',function(e){e.preventDefault();});

    };

    FLIPBOOK.Book.prototype.constructor = FLIPBOOK.Book;

    FLIPBOOK.Book.prototype = {
        /**
         * add new page to book
         * @param i
         */

        addPage:function(i, spread){
            var page = new FLIPBOOK.Page(this.options.pages[i], this.pageWidth, this.pageHeight, this.pages.length, this, this.options.pages.length, spread);
            this.wrapper.appendChild(page.wrapper);
            this.pages.push(page);
        },

        numPages: function() {
            return this.pages.length;
        },

        setCurrentPage: function(i) {
            this.rightIndex = i;
            this.main.updateCurrentPage();
            this.updateVisiblePages();
        },

        // i - page number, 0-based 0,1,2,... pages.length-1
        goToPage: function (i, closeZoom) {
            
            //close side menus
            $('.eb-page-htmlContainer').removeClass('nav-open');

            //Requires audio object to exist
            setTimeout(function(e) { stopAllAudio(); }, 500);
            

            closeZoom = (typeof closeZoom != 'undefined') ? closeZoom : false;

            //console.log('goToPage: ' + i);

            if(typeof eBrochure.Zoom != 'undefined' && closeZoom) {

                if(eBrochure.Zoom.open) {
                    eBrochure.Zoom.hideZoom();
                }

            }

            if (i < 0 || i > this.pages.length) return;
            if (this.animating) return;
            if(isNaN(i)) return;

            this.goingToPage = i;


            if(this.displayMode == 'flip') {

                // convert target page to right index 0,2,4, ... pages.length
                i = (i % 2 == 1) ? i + 1 : i;
        
                var pl, pr, plNew, prNew;
        
                // if going left or right
                if (i < this.rightIndex) {
        
                    //flip left
                    pl = this.pages[this.rightIndex - 1];
                    pr = this.pages[i];
                    if (i > 0) {
                        plNew = this.pages[i - 1];
                        if(this.flipType == '2d')
                        plNew.expand();
                        plNew.show();
                    }
                    if(this.flipType == '2d')
                    pr.contract();

                    this.animatePages(pl, pr);

                } else if (i > this.rightIndex) {

                    //flip right
                    pl = this.pages[i - 1];
                    pr = this.pages[this.rightIndex];
                    if (i < this.pages.length) {
                        prNew = this.pages[i];
                        if(this.flipType == '2d')
                        prNew.expand();
                        prNew.show();
                    }
                    if(this.flipType == '2d')
                    pl.contract();
                    this.animatePages(pr, pl);
                }

                this.rightIndex = i;

                if(! window.isPopState && Modernizr.history) {
                    pushHistoryStack(i);
                }

                window.isPopState = false;

            } else if(this.displayMode == 'single') {

                this.main.slider.select(i);

                this.rightIndex = i;
                this.main.updateCurrentPage();
                this.updateVisiblePages();

            }

        },

        /**
         * page flip animation
         * @param first
         * @param second
         */

        animatePages: function (first, second) {

            this.animating = true;

            var self = this,
                time1 = self.options.time1,
                time2 = self.options.time2,
                transition1 = self.options.transition1,
                transition2 = self.options.transition2;

            first.show();
            
            function msieversion() {

                var ua = window.navigator.userAgent;
                var msie = ua.indexOf("MSIE ");

                if (msie > 0 || !!navigator.userAgent.match(/Trident.*rv\:11\./)) {
                    return true;
                }
                else {
                    return false;
                }

            }

            $(first.wrapper).css(self.transform, 'rotateY(0deg)');

            $(document).trigger('goToSpread_' + self.goingToPage, [self]);
            var flipText = '';
            //FIRST START
            if(msieversion()) {
                flipText = '2d';
            } else {
                flipText = '3d';
            }
            
            if(this.flipType == flipText) {

                second.show();
                $(second.wrapper).css('visibility', 'hidden');

                $(first.wrapper).css('visibility', 'visible');
                $(first.wrapper).css("text-indent", '0px');
                $(first.wrapper).css(self.transform,'rotateY(0deg)');

                var angle = (first.index < second.index)  ? "-90" : "90";

                $(first.wrapper).animate({ textIndent: angle },
                    {

                        step: function(now,fx) {
                            var stepAngle = Math.round(now);
                            stepAngle = (stepAngle === -1) ? -2 : stepAngle;
                            $(this).css(self.transform, 'rotateY('+ stepAngle +'deg)');
                        },

                        duration:time1,
                        easing:transition1,
                        complete:function(){

                            //----------------
                            // FIRST COMPLETE
                            //----------------

                            first.hide();
                            first.hideVisibility();
                            $(second.wrapper).css('visibility', 'visible');

                            $(second.overlay).animate({opacity:0},{duration:time2,easing:transition2});
                            //first complete, animate second
                            $(second.wrapper).css(self.transform,'rotateY('+angle+'deg)');

                            //second initial ange
                            $(second.wrapper).css("text-indent", String(-angle)+'px');
                            $(second.wrapper).animate({ textIndent: 0 },
                                {
                                    step: function(now,fx) {

                                            var stepAngle = Math.round(now);

                                            stepAngle = (stepAngle === 1) ? 2 : stepAngle;

                                            $(this).css(self.transform,'rotateY('+ stepAngle +'deg)');
                                        },
                                    complete:function(){
                                        $(first.wrapper).css(self.transform,'rotateY(0deg)');
                                        $(first.wrapper).css('visibility','visible');
                                        $(second.wrapper).css(self.transform,'rotateY(0deg)');
                                        $(second.wrapper).css('visibility','visible');
                                    },
                                    duration:time2,
                                    easing:transition2
                                }
                            );
                        }
                    }
                );
            }
            else {
                $(first.wrapper).animate({width:0}, time1, transition1,
                    //on complete
                    function() {
                        second.show();
                        $(second.wrapper).animate({width:second.width}, time2, transition2);
                    });

            }

            self.updateVisiblePages();

            if (self.options.onTurnPageStart)
                    self.options.onTurnPageStart.call(self);

            // set class of current & target spread
            var currentSpread = this.rightIndex,
                targetSpread = this.goingToPage;

            //console.log(currentSpread);

            var targetSpreadEven = Math.ceil(targetSpread/2) + 1;

            //console.log('targetSpreadEven: ' + targetSpreadEven);

            var targetSpreadClass = prefixClass('page.spread') + targetSpreadEven;
                  //var targetSpreadClass = '.flipbook-page.spread' + targetSpreadEven;

            //BOTH COMPLETE
            var pageTurnCompleteTimeout = Number(time1) + Number(time2);

            var isFirst = (targetSpread == 0);
            var isLast = (this.pages.length == targetSpread || this.pages.length-1 == targetSpread);

            setTimeout(function() {
                $('.' + targetSpreadClass).addClass('current-spread');
                $('body').removeClass('first-page last-page');
                if(isFirst) $('body').addClass('first-page');
                if(isLast) $('body').addClass('last-page');

            }, 250);

            //console.log('pageTurnCompleteTimeout: ' + pageTurnCompleteTimeout);

            setTimeout(function () {

                var previousSpreadClass = prefixClass('page.spread') + ((currentSpread/2) + 1);

                $('.' + previousSpreadClass).removeClass('current-spread');

                //console.log('removing class .current-spread from .' + prefixClass('page.spread') + ((currentSpread/2) + 1));

                $(document).trigger('showSpread_' + self.rightIndex, [self]);

                /* 
                 * updateCurrentPage is for the bottom input element for page navigation
                 */
                self.main.updateCurrentPage();

                self.animating = false;
                self.updateVisiblePages();

                // reset page transform
                $(first.wrapper).css(self.transform,'rotateY(0deg)');
                $(second.wrapper).css(self.transform,'rotateY(0deg)');

                //Turn of videos from origin spread
                stopIframeVideo('.current-spread');

            }, pageTurnCompleteTimeout);
        },
        /**
         * update page visibility depending on current page index
         */
        updateVisiblePages: function () {

            if (this.animating) return;

            if(this.displayMode == 'flip') {

                for (var i = 0; i < this.pages.length; i++) {
        
                    if ((i < (this.rightIndex - 1)) || (i > (this.rightIndex))) {
                        if(this.flipType == '2d') this.pages[i].contract();
                        this.pages[i].hide();
                    } else {
                        if(this.flipType == '2d') this.pages[i].expand();
                        this.pages[i].show();
                    }
        
                    if (this.rightIndex == 0) {
                        if(this.flipType == '2d') this.pages[1].contract();
                        this.pages[1].hide();
                    }
        
                }

            }

            // preload adjacent pages
            var index = this.rightIndex, pages = this.pages;
            if(index > 2 && pages[index -3] != undefined) pages[index -3].loadPage();
            if(index > 0 && pages[index -2] != undefined) pages[index -2].loadPage();
            if(index > 0 && pages[index -1] != undefined) pages[index -1].loadPage();
            if(index < pages.length && pages[index] != undefined) pages[index].loadPage();
            if(index < pages.length && pages[index +1] != undefined) pages[index +1].loadPage();
            if(index < pages.length-2 && pages[index +2] != undefined) pages[index +2].loadPage();

        },

        /**
         * go to next page
         */
        nextPage: function () {

            if (this.animating) return;

            var nextIndex = (this.displayMode == 'flip') ? this.rightIndex + 2 : this.rightIndex + 1;

            if (this.rightIndex == (this.pages.length - 1)) return;

            this.goToPage(nextIndex, false);

            // check if currently zoomed
            var isZoomed = (this.main.isZoomed) ? true : false;
            if(isZoomed) this.main.Zoom.showZoom();
        },

        /**
         * go to previous page
         */
        prevPage:function () {

            if (this.rightIndex == 0 || this.animating) return;

            var prevIndex = (this.displayMode == 'flip') ? this.rightIndex - 2 : this.rightIndex - 1;
            this.goToPage(prevIndex, false);

            // check if currently zoomed
            var isZoomed = (this.main.isZoomed) ? true : false;
            if(isZoomed) this.main.Zoom.showZoom();
        },

        firstPage:function () {

            if (this.animating) return;
            this.goToPage(0);

        },

        lastPage:function () {

            if (this.animating) return;

            this.goToPage(this.pages.length);

        },

        clearStyles: function() {

            //console.log(this.pages);

            $.each(this.pages, function(i, page) {

                var pageEl = $(page.wrapper),
                    pageWidth = pageEl.width(),
                    pageHeight = pageEl.height();

                pageEl.attr('style', '').css({
                    width: pageWidth,
                    height: pageHeight
                });

            });

        }

    };

    FLIPBOOK.Page = function (options, width, height, index, book, numPages, spread) {

        this.wrapper = document.createElement('div');
        var $wrapper = $(this.wrapper);

        //console.log('index: ' + index);
        //console.log('numPages: ' + numPages);

        // custom class names
        this.classes = options.classes || '';

        // add first/last class
        var isFirstPage = (index == 0) ? true : false;
        var isLastPage = (index == numPages-1) ? true : false;
        
        if(isFirstPage) this.classes += ' page-first';
        if(isLastPage) this.classes += ' page-last';
        if(!isFirstPage && !isLastPage) this.classes += ' page-inside';

        spread = (spread == 0) ? 1 : ((spread > 2) ? (spread/2 + 1) : spread);

        var pageNum = (index+1);
        var pageID = 'page' + pageNum;
        var spreadID = 'spread' + spread;

        this.classes += ' ' + pageID;
        this.classes += ' ' + spreadID;

        // add page left/right class
        if (index % 2 == 0) {
            this.classes += ' page-right';
        } else {
            this.classes += ' page-left';
        }

        //console.log(this.classes);

        $wrapper.addClass(prefixClass('page') + ' ' + this.classes);
        $wrapper.attr('id', pageID);

        this.s = this.wrapper.style;
        this.index = index;
        this.book = book;
        this.width = width;
        this.height = height;

        this.invisible = false;

        this.imageLoader = new Image();

        //black overlay that will be used for shadow in 3d flip
        this.showOverlay = options.overlay || false;

        if(this.showOverlay) {
            this.overlay = new Image();
            this.overlay.src = book.options.assets.overlay;
            this.wrapper.appendChild(this.overlay);
            this.overlay.style.opacity = '0';
        }

        this.expanded = true;

        this.s.width = String(width) + 'px';
        this.s.height = String(height) + 'px';

        if(this.book.displayMode == 'flip') {

            // position pages
            if (this.index % 2 == 0) {
                // left
                this.s.zIndex = String(100 - this.index);
                this.s.left = '50%';
            } else {
                // right
                this.s.zIndex = String(100 + this.index);
                this.s.right = '50%';
            }

        } else if(this.book.displayMode == 'single') {

            this.s.top = '50%';
            this.s.left = '50%';
            this.s.marginLeft = String(-(width/2)) + 'px';
            this.s.marginTop = String(-(height/2)) + 'px';

        }

        // HTML page content
        this.htmlContent = options.htmlContent || false;
        this.pageURL = options.pageURL || false;

        // create container
        this.htmlContainer = document.createElement('div');
        $(this.htmlContainer).addClass(prefixClass('page-htmlContainer')).data('pageNum', pageNum);
        this.wrapper.appendChild(this.htmlContainer);
        this.index % 2 == 0 ? this.right(this.htmlContainer) : this.left(this.htmlContainer);

        if(options.pageBG) {

            var htmlContainer = $(this.htmlContainer);

            htmlContainer.css('opacity', 0);
console.log(options.pageBG);
            $('<img />').attr('src', options.pageBG).appendTo('body').hide().load(function() {
                htmlContainer.css('background-image', 'url(' + options.pageBG + ')');
                $(this).remove();
                htmlContainer.css('opacity', 1);
            });

        }

        if(this.showPreloadImage) this.image.style[this.book.transform] = 'translateZ(0)';

        if(this.showOverlay) {
            this.overlay.style[this.book.transform] = 'translateZ(0)';
            this.overlay.style['pointer-events'] = 'none';
        }

        if(this.book.displayMode == 'flip') {

            this.s.top = '0px';

            if (this.book.flipType == '3d') {
                this.wrapper.style[this.book.transformOrigin] = (this.index % 2 != 0) ? '100% 50%' : '0% 50%';
            }

        }

    };

    /**
     * prototype
     * @type {Object}
     */
    FLIPBOOK.Page.prototype = {

        loadPage:function () {

            if(this.loaded == true) return;
            this.loaded = true;

            //console.log('loadPage: ' + this.pageURL);

            var self = this;

            if(this.htmlContent || this.pageURL) {

                if(this.pageURL !== false) {

                    $.ajax({
                        htmlContainer: this.htmlContainer,
                        beforeSend: function(a, s) { a.htmlContainer = s.htmlContainer; },
                        url: this.pageURL,
                        success: function(content, status, a) {

                            a.htmlContainer.innerHTML = content;

                            // fire page load events on document
                            $(document).trigger('pageContentLoaded', [self, a.htmlContainer]);
                            $(document).trigger('page_' + (self.index+1) + '_ContentLoaded', [self, a.htmlContainer]);

                        }

                    });

                } else {
                    this.htmlContainer.innerHTML = this.htmlContent;
                }

            }
        },

        flipView:function () {

        },
        /**
         * expand page to full width
         */
        expand:function () {
            if(!this.expanded)
                this.s.width = String(this.width) + 'px';
            this.expanded = true;
        },
        /**
         * contract page to width 0
         */
        contract:function () {
            if(this.expanded)
                this.s.width = '0px';
            this.expanded = false;
        },
        show:function () {
            if(this.hidden){
    //            this.invisible = false;
    //            this.s.visibility = 'visible';
                this.s.display = 'block';
            }
            this.hidden = false;
        },
        hide:function () {
            if(!this.hidden){
                this.s.display = 'none';
            }
    //            this.s.visibility = 'hidden';
            this.hidden = true;
        },
        hideVisibility:function () {
            if(!this.invisible)
                this.s.visibility = 'hidden';
            this.invisible = true;
        },
        /**
         * init left page image
         * @param image
         */
        left:function (image) {

            if(this.showPreloadImage) {
                var s= image.style;
                s.width = String(this.width) + 'px';
                s.height = String(this.height) + 'px';
                s.position = 'absolute';
                s.top = '0px';
                s.right = '0px';
            }

        },
        /**
         * init right page image
         * @param image
         */
        right:function (image) {

            if(this.showPreloadImage) {
                var s= image.style;
                s.width = String(this.width) + 'px';
                s.height = String(this.height) + 'px';
                s.position = 'absolute';
                s.top = '0px';
                s.left = '0px';
            }

        }
    };

    var FLIPBOOK = FLIPBOOK || {};

    FLIPBOOK.Zoom = function (options) {
        var self = this;
        self.main = options.main

        this.ebZoomWrap = $('#ebZoomWrap');
        this.ebZoom = $('#ebZoom');

        this.options = {
            "viewportWidth" : "100%",
            "viewportHeight" : "100%",
            "fitToViewportShortSide" : false,
            "contentSizeOver100" : false,
            "startScale" :0.5,
            "startX" : 0,
            "startY" : 0,
            "animTime" : 150,
            "draggInertia" : 0,
            "zoomLevel" : 1,
            "zoomStep" : 0.1
        };

        this.open = false;

        this.ebZoomWrap.hide();

        this.bindZoomControls();

    };

    FLIPBOOK.Zoom.prototype.constructor = FLIPBOOK.Zoom;

    FLIPBOOK.Zoom.prototype = {

        bindZoomControls: function() {

            var self = this, $document = $(document);

            // show/hide zoom overlay
            $document.on('click', '.eb-action-toggle-zoom', function() { self.showZoom() });
            $document.on('click', '.eb-action-close-zoom', function() { self.hideZoom() });

            // zoom in button
            $document.on('mousedown', '.eb-action-zoom-in', function() { self.zoomIn() });
            $document.on('mouseup', '.eb-action-zoom-in', function() { self.zoomStop() });

            // zoom out button
            $document.on('mousedown', '.eb-action-zoom-out', function() { self.zoomOut() });
            $document.on('mouseup', '.eb-action-zoom-out', function() { self.zoomStop() });

            $document.on('dblclick', '.eb-book', function() { self.showZoom() });

            $document.hammer({ event: 'doubletap', taps: 2 });

            $document.on('doubletap', function(e) {

                var target = $(e.target);

                if(target.is('.eb-page-htmlContainer')) {
                    self.showZoom();
                }

                if(target.is('img') || target.is('.lhp_miv_holder')) {
                    self.hideZoom();
                }

            });

        },

        showZoom: function (customIMG) {
            
            var imageSRC = (typeof customIMG != "undefined") ? customIMG : false;

            if (this.open && this.main.isZoomed === false) return;
            var self = this;

            if(! imageSRC) {

                var ri = self.main.Book.rightIndex, currentSpread, currentPage;
        
               // console.log('rightIndex: ' + ri);
               
                if(self.main.Book.displayMode == 'flip') {
        
                    if(ri == 0) {
                        currentSpread = 1;
                    } else if(ri == 2) {
                        currentSpread = 2;
                    } else {
                        currentSpread = (ri / 2) + 1;
                    }

                    var totalSpreads = Math.ceil(self.main.Book.pages.length / 2) + 1;
                    this.generateSpreadLinks(currentSpread, totalSpreads);

                    // console.log('---');
                    // console.log('pageNum: '+ri);
                    // console.log('spreadNum: '+currentSpread);

                    if(ri == 0) {
                        var pageType = eBrochureConfig.pages[ri].type;
                        var pageTemplateNumber = eBrochureConfig.pages[ri].template_number;
                    } else {
                        var pageType = eBrochureConfig.pages[ri-1].type;
                        var pageTemplateNumber = eBrochureConfig.pages[ri-1].template_number;
                    }

                    // console.log('pagetemplateNumber: '+pageTemplateNumber);

                    if (pageTemplateNumber > 1) {
                        var ptn = pad(pageTemplateNumber/2+1, 3);
                    } else {
                        var ptn = pad(pageTemplateNumber, 3);
                    }


                } else {
                    currentPage = ri + 1;

                    this.generatePageLinks(currentPage);

                    var pageType = eBrochureConfig.pages[currentPage-1].type;
                    var pageTemplateNumber = eBrochureConfig.pages[currentPage-1].template_number;

                }

                // console.log('temp number: '+pageTemplateNumber);
                // console.log('curr spread: '+currentSpread);

                if(self.main.Book.displayMode == 'flip') {
                    currentSpread = ptn
                    imageSRC = pageType+"/large/spread-" + currentSpread + ".jpg";
                } else {
                    currentPage = pad(pageTemplateNumber, 3);
                    imageSRC =  pageType+"/large/page-" + currentPage + ".jpg";
                }

                //console.log(imageSRC);

            }



             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'Open Zoom - Page ' + eBrochure.Book.rightIndex});


            // show
            showOverlay();
            

            //insert thumbnail into overlay
            //get currently playing video title

            // var thumb_v_path = videojs("mmr_video").poster();
            // var thumb_v_div ="<div><img src='" + thumb_v_path +"'></div>";
            // alert(thumb_v_div );



            var lhpSettings = $.extend(this.options, {
                "contentUrl" : imageSRC
            });

            if(this.main.isZoomed) {
                this.ebZoom.lhpMegaImgViewer("destroy");
            }

            this.ebZoom.lhpMegaImgViewer(lhpSettings);

            this.ebZoomWrap.fadeIn();

            this.open = true;
            this.main.isZoomed = true;

        },

        hideZoom: function () {
            if (! this.open) return;

            this.ebZoom.lhpMegaImgViewer("destroy");
            this.open = false;
            this.main.isZoomed = false;

            // hide
            this.ebZoomWrap.fadeOut();
            hideOverlay();

        },

        zoomIn: function () {
            this.ebZoom.lhpMegaImgViewer("zoom");
        },

        zoomOut: function () {
            this.ebZoom.lhpMegaImgViewer("unzoom");
        },

        zoomStop: function () {
            this.ebZoom.lhpMegaImgViewer("zoomStop");
        },

        pc: function(val1, val2) {
            return ((val1 / val2) * 100);
        },

        linkWidthPC: function(w, spread) {

            var pageWidth = eBrochureConfig.pageWidth;
                pageWidth = (spread) ? pageWidth*2 : pageWidth;

            w = parseInt(w.replace(/px/, ''));

            return this.pc(w, pageWidth);

        },

        linkHeightPC: function(h) {
            h = parseInt(h.replace(/px/, ''));
            return this.pc(h, eBrochureConfig.pageHeight);
        },

        linkTopPC: function(h) {
            h = parseInt(h.replace(/px/, ''));
            return this.pc(h, eBrochureConfig.pageHeight);
        },

        linkLeftPC: function(l, spread, spreadRight) {

            var pageWidth = eBrochureConfig.pageWidth;
                pageWidth = (spread) ? pageWidth*2 : pageWidth;

            l = parseInt(l.replace(/px/, ''));

            if(spreadRight) l = l + eBrochureConfig.pageWidth;

            return this.pc(l, pageWidth);

        },

        /*
         *
         * Assumption made: ebrochure will always start and end with a single page
         *
        */

        generateSpreadLinks: function(currentSpread, totalSpreads) {
            var self = this;

            var speadClass = '.spread' + currentSpread,
                spreadPageLeft = $(speadClass + '.page-left'),
                spreadPageRight = $(speadClass + '.page-right'),
                spreadLeftLinks = spreadPageLeft.find('.eb-link'),
                spreadRightLinks = spreadPageRight.find('.eb-link'),
                spreadLinks = [];

    /*
            function linkLWpc(w) { w = parseInt(w.replace(/px/, '')); return ((w / eBrochureConfig.pageWidth) * 100) / 2; }
            function linkRWpc(w) { w = parseInt(w.replace(/px/, '')); return (w / (eBrochureConfig.pageWidth * 2)) * 100; }
            function linkRLpc(w) { w = parseInt(w.replace(/px/, '')) + eBrochureConfig.pageWidth; return (w / (eBrochureConfig.pageWidth * 2)) * 100; }
            function linkHpc(h) { h = parseInt(h.replace(/px/, '')); return (h / eBrochureConfig.pageHeight) * 100; }
    */

            //console.log(spreadLeftWH);

            spreadLeftLinks.each(function() {

                var a = $(this), link = {
                    id : a.attr('id'),
                    classes : a.attr('class'),
                    href : a.attr('href'),
                    target : a.attr('target'),
                    goto_page : a.attr('data-goto-page'),
                    height : self.linkHeightPC(a.css('height')),
                    top : self.linkTopPC(a.css('top')),
                    audio : a.attr('data-audio'),
                    fresco_group : a.attr('data-fresco-group'),
                    fresco_groupoptions : a.attr('data-fresco-group-options'),
                    fresco_caption : a.attr('data-fresco-caption'),
                    fresco_options: a.attr('data-fresco-options'),
                    package_name: a.attr('data-package'),
                    links: a.attr('data-links'),
                    modal_height: a.attr('data-height'),
                    onclick : a.attr('onClick')
                };

                isSpread = (totalSpreads === currentSpread ? false : true);

                link['width'] = self.linkWidthPC(a.css('width'), isSpread);

                link['left'] = self.linkLeftPC(a.css('left'), isSpread, false);

                spreadLinks.push(link);

            });

            spreadRightLinks.each(function() {

                var a = $(this), link = {
                    classes : a.attr('class'),
                    href : a.attr('href'),
                    target : a.attr('target'),
                    goto_page : a.attr('data-goto-page'),
                    height : self.linkHeightPC(a.css('height')),
                    top : self.linkTopPC(a.css('top')),
                    gallery : a.attr('data-gallery'),
                    images : a.attr('data-images'),
                    audio : a.attr('data-audio'),
                    fresco_group : a.attr('data-fresco-group'),
                    fresco_groupoptions : a.attr('data-fresco-group-options'),
                    fresco_caption : a.attr('data-fresco-caption'),
                    fresco_options: a.attr('data-fresco-options'),
                    package_name: a.attr('data-package'),
                    links: a.attr('data-links'),
                    modal_height: a.attr('data-height'),
                    onclick : a.attr('onClick')
                };

                /*
                 * The first page although on the right, is not considered 'on the right'
                 * regarding the linkLeftPC third parameter (spreadRight). Technically
                 * it is not on the right of a spread, since it is not a spread.
                 */

                isSpread = (1 === currentSpread ? false : true);

                link['width'] = self.linkWidthPC(a.css('width'), isSpread),
                link['left'] = self.linkLeftPC(a.css('left'), isSpread, isSpread),

                spreadLinks.push(link);

            });

            this.renderLinks(spreadLinks);

        },

        generatePageLinks: function(currentPage) {
            var self = this;

            var $page = $('.page' + currentPage),
                $pageLinks = $page.find('.eb-link'),
                pageLinks = [];

          //  alert('generatePageLinks');

            $pageLinks.each(function() {

                var a = $(this), link = {
                    classes : a.attr('class'),
                    href : a.attr('href'),
                    target : a.attr('target'),
                    goto_page : a.attr('data-goto-page'),
                    width : self.linkWidthPC(a.css('width'), false),
                    height : self.linkHeightPC(a.css('height')),
                    top : self.linkTopPC(a.css('top')),
                    left : self.linkLeftPC(a.css('left'), false, false),
                    gallery : a.attr('data-gallery'),
                    images : a.attr('data-images'),
                    audio : a.attr('data-audio'),
                    fresco_group : a.attr('data-fresco-group'),
                    fresco_groupoptions : a.attr('data-fresco-group-options'),
                    fresco_caption : a.attr('data-fresco-caption'),
                    fresco_options: a.attr('data-fresco-options'),
                    onclick : a.attr('onClick')
                };

                pageLinks.push(link);

            });

            this.renderLinks(pageLinks);

        },

        renderLinks: function(links) {
            var self = this;

            this.ebZoom.bind('mivReady', function() {

                var zoomContainer = $('.lhp_miv_content_holder');
                zoomContainer.find('a').remove();

                $.each(links, function(i, link) {
                    var linkHTML = $('<a></a>');
                    linkHTML.attr('href', link.href);
                    linkHTML.attr('class', link.classes);
                    if(link.target) linkHTML.attr('target', link.target);
                    if(link.goto_page) linkHTML.attr('data-goto-page', link.goto_page);
                    if(link.audio) linkHTML.attr('data-audio', link.audio);

                    if(link.fresco_group) linkHTML.attr('data-fresco-group', link.fresco_group + '-zoom');
                    if(link.fresco_groupoptions) linkHTML.attr('data-fresco-group-options', link.fresco_groupoptions);
                    if(link.fresco_caption) linkHTML.attr('data-fresco-caption', link.fresco_caption);
                    if(link.fresco_options) linkHTML.attr('data-fresco-options', link.fresco_options);
                    if(link.onclick) linkHTML.attr('onClick', link.onclick);

                    if(link.package_name) linkHTML.attr('data-package', link.package_name);
                    if(link.links) linkHTML.attr('data-links', link.links);
                    if(link.modal_height) linkHTML.attr('data-height', link.modal_height);


                    linkHTML.css({
                        top : link.top + '%',
                        left : link.left + '%',
                        width : link.width + '%',
                        height : link.height + '%'
                    });

                    if(link.gallery) linkHTML.attr('data-gallery', link.gallery);
                    if(link.images) linkHTML.attr('data-images', link.images);

                    zoomContainer.append(linkHTML);

                    self.ebZoom.unbind('mivReady');

                });


            });

        }

    };

    var FLIPBOOK = FLIPBOOK || {};

    FLIPBOOK.Thumbs = function (options) {
        var self = this;
        self.main = options.main

        this.ebThumbsWrap = $('#ebThumbsWrap');
        this.ebThumbs = $('#ebThumbs');
        this.ebThumbSlider = false;
        this.thumbs = [];

        this.thumbs = [];

        this.options = {};

        this.open = false;
        this.setup = false;
        this.slider = false;

        this.ebThumbsWrap.css('visibility', 'hidden');

        //this.ebThumbsWrap.hide();

        this.bindThumbControls();
        this.prepareThumbs();
        //this.generateThumbs();

        $(document).on('breakpointChange', function() {
            self.hideThumbs();
            self.destroyThumbs();
        });

    };

    FLIPBOOK.Thumbs.prototype.constructor = FLIPBOOK.Thumbs;

    FLIPBOOK.Thumbs.prototype = {

        prepareThumbs: function() {
            var self = this;

            if(self.main.Book.displayMode == 'flip') {

                var numSpreads = (eBrochureConfig.numPages / 2) + 1;
            
                for(p=0; p < numSpreads; p++) {
        
                    var pageNum = (p == 0) ? 1 : p*2;
        
                    if(pageNum <= 2) {
                        spreadNum = pad(pageNum, 3);
                    } else {
                        spreadNum = pad(p+1, 3);
                    }
                    

                    // console.log('---');
                    // console.log('pageNum: '+pageNum);
                    // console.log('spreadNum: '+spreadNum);

                    var pageType = eBrochureConfig.pages[pageNum-1].type;
                    var pageTemplateNumber = eBrochureConfig.pages[pageNum-1].template_number;

                    // console.log('pagetemplateNumber: '+pageTemplateNumber);

                    if (pageTemplateNumber > 1) {
                        var ptn = pad(pageTemplateNumber/2+1, 3);
                    } else {
                        var ptn = pad(pageTemplateNumber, 3);
                    }

                    self.thumbs.push( { page: pageNum , src: pageType+'/thumbs/spread-' + ptn + '.jpg' } );

        
                }

            } else {

                var numPages = eBrochureConfig.numPages;

                for(p=0; p < numPages; p++) {


                    var pageNum = pad(p+1, 3);

                    var pageType = eBrochureConfig.pages[p].type;
                    var pageTemplateNumber = eBrochureConfig.pages[p].template_number;
                    var ptn = pad(pageTemplateNumber, 3);

                   
                   self.thumbs.push( { page: pageNum , src: pageType+'/thumbs/page-' +ptn + '.jpg' } );
                }

            }
      
        },

        bindThumbControls: function() {

            var self = this, $document = $(document);

            // show/hide zoom overlay
            $document.on('click', '.eb-action-toggle-thumbs', function() { self.showThumbs() });
            $document.on('click', '.eb-action-close-thumbs', function() { self.hideThumbs() });

        },

        generateThumbs: function() {
            var self = this;

            var tpp = 9, rows, cols, thumbGroups = [];

            switch(window.currentBreakpoint) {
                case 'lg' : tpp = 9; rows = 3; cols = 3; break;
                case 'md' : tpp = 9; rows = 3; cols = 3; break;
                case 'sm' : tpp = 9; rows = 3; cols = 3; break;
                case 'ipad-landscape' : tpp = 6; rows = 2; cols = 3; break;
            }

            //console.log(tpp);

            if(window.currentBreakpoint !== 'xs') {
                thumbGroups = chunkArray(this.thumbs, tpp);
            } else {
                thumbGroups = [this.thumbs];
            }

            //console.log(thumbGroups);

            var thumbCount = 1;

            $.each(thumbGroups, function(i, group) {

                //console.log(group);

                var groupHTML = $('<div class="eb-thumb-group"></div>'),
                    groupUL = $('<ul></ul>');

                $.each(group, function(t, thumb) {

                    var thumbHTML = $('<li class="col-xs-6 col-sm-4"><a href="#" data-goto-page="' + thumb.page + '" class="eb-thumbnail-link"><img src="' + thumb.src + '"></a></li>');

                    if(thumbCount == 1) thumbHTML.addClass('front');
                    if(thumbCount == self.thumbs.length) thumbHTML.addClass('back');

                    groupUL.append(thumbHTML);

                    $(document).on('click', '.eb-thumbnail-link', function() {
                        self.hideThumbs();
                    });

                    thumbCount++;

                });

                groupHTML.append(groupUL);
                self.ebThumbs.append(groupHTML);

                self.setup = true;

            });

            if(self.main.Book.displayMode == 'flip') {

                setTimeout(function() {
        
                    self.ebThumbSlider = new Flickity('#ebThumbs', {
                        cellAlign: 'left',
                        contain: true,
                        prevNextButtons: false
                    });
        
                }, 500);

                this.slider = true;
        
                var thumbContainerHeight = (eBrochureConfig.thumbHeight + 30) * rows / 2;
                self.ebThumbs.css({ 'height' : thumbContainerHeight , marginTop : -(thumbContainerHeight/2) });
                self.ebThumbs.find('.flickity-viewport').css('height', thumbContainerHeight);

            } else {
                self.ebThumbs.removeAttr('style');
            }

            this.ebThumbsWrap.hide();
            this.ebThumbsWrap.css('visibility', 'visible');

        },

        destroyThumbs: function () {
            var self = this;

            //console.log(self.ebThumbSlider);

            if(self.slider) {
                self.ebThumbSlider.destroy();
                self.ebThumbSlider = false;
                self.ebThumbs.find('.eb-thumb-group').remove();
                self.slider = false;
                self.setup = false;
            }

        },

        showThumbs: function () {
            if (this.open) return;
            var self = this;

            if(! self.setup) {
                self.generateThumbs();
            }

             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'Show Thumbnails - Page ' + eBrochure.Book.rightIndex});

            // show
            showOverlay('eb-thumbs-overlay');

            this.ebThumbsWrap.fadeIn();

            this.open = true;

        },

        hideThumbs: function () {
            if (! this.open) return;

            // hide
            this.ebThumbsWrap.fadeOut();
            hideOverlay('eb-thumbs-overlay');

            this.open = false;
        }

    };

    // This THREEx helper makes it easy to handle the fullscreen API
    // * it hides the prefix for each browser
    // * it hides the little discrepencies of the various vendor API
    // * at the time of this writing (nov 2011) it is available in 
    //   [firefox nightly](http://blog.pearce.org.nz/2011/11/firefoxs-html-full-screen-api-enabled.html),
    //   [webkit nightly](http://peter.sh/2011/01/javascript-full-screen-api-navigation-timing-and-repeating-css-gradients/) and
    //   [chrome stable](http://updates.html5rocks.com/2011/10/Let-Your-Content-Do-the-Talking-Fullscreen-API).

    // 
    // # Code

    //

    /** @namespace */
    var THREEx      = THREEx        || {};
    THREEx.FullScreen   = THREEx.FullScreen || {};

    /**
     * test if it is possible to have fullscreen
     * 
     * @returns {Boolean} true if fullscreen API is available, false otherwise
    */
    THREEx.FullScreen.available = function()
    {
        return this._hasWebkitFullScreen || this._hasMozFullScreen;
    }

    /**
     * test if fullscreen is currently activated
     * 
     * @returns {Boolean} true if fullscreen is currently activated, false otherwise
    */
    THREEx.FullScreen.activated = function()
    {
        if( this._hasWebkitFullScreen ){
            return document.webkitIsFullScreen;
        }else if( this._hasMozFullScreen ){
            return document.mozFullScreen;
        }else{
            console.assert(false);
        }
    }

    /**
     * Request fullscreen on a given element
     * @param {DomElement} element to make fullscreen. optional. default to document.body
    */
    THREEx.FullScreen.request   = function(element)
    {
        element = element   || document.body;
        if( this._hasWebkitFullScreen ){
            element.webkitRequestFullScreen();
        }else if( this._hasMozFullScreen ){
            element.mozRequestFullScreen();
        }else{
            console.assert(false);
        }
    }

    /**
     * Cancel fullscreen
    */
    THREEx.FullScreen.cancel    = function()
    {
        if( this._hasWebkitFullScreen ){
            document.webkitCancelFullScreen();
        }else if( this._hasMozFullScreen ){
            document.mozCancelFullScreen();
        }else{
            console.assert(false);
        }
    }

    // internal functions to know which fullscreen API implementation is available
    THREEx.FullScreen._hasWebkitFullScreen  = 'webkitCancelFullScreen' in document  ? true : false; 
    THREEx.FullScreen._hasMozFullScreen = 'mozCancelFullScreen' in document ? true : false; 


    //include "e-brochure/includes/Thumb.js"

    jQuery(document).ready(function($) {
        
        if(isMobile.any()) {
            $('body').removeClass('css3-transitions');
        }

        // default ebrochure config
        eBrochureConfig = $.extend({

            btnNext: true,
            btnPrev: true,
            btnZoomIn: true,
            btnZoomOut: true,
            btnToc: true,
            btnThumbs: false,
            btnShare: false,
            btnFullscreen: false,
            startPage: 0,
            flipType: '3d',
            time1: 500,
            time2: 600

        }, eBrochureConfig);

        // have at it
        $("#ebContainer").eBrochure(eBrochureConfig);

        // go to page links
        $(document).on('click', 'a[data-goto-page]', function(e) {
            e.preventDefault();
            var targetPage = $(this).data('goto-page') - 1;
            var targetPageStats = $(this).data('goto-page');
             // 2020-10 Events tracking - OK
            gtag('event', 'Click', { 'event_category' : 'Navigation', 'event_action' : 'Click', 'event_label' : 'TOC GoTo - Page ' + targetPageStats});
            eBrochure.Book.goToPage(targetPage, true);
             
        });
        
        
        // custom modal open for MMR
        $(document).on('click', '.eb-thumb-group .back a', function(e) {
            e.preventDefault();

            //open contact us modal
            setTimeout(function() {
                $('#ebContactUsModal').modal('show');
            }, 500);
        });

        
        // custom modal open for MMR
        $(document).on('click', '.showContactModal', function(e) {
            e.preventDefault();

            //open contact us modal
            setTimeout(function() {
                $('#ebContactUsModal').modal('show');
            }, 500);
             
        });


        // video links
        $(document).on('click', '.fresco', function(e) {
            e.preventDefault();

            //console.log("clicked");

            var a = $(this);

            if(a.hasClass('youtube')) {

                Fresco.show( { url : a.attr('href') , options : {
                    width: 853,
                    height: 480,
                    youtube: { autoplay: 0 }
                }});

            } else {

                Fresco.show(a.attr('href'));

            }

            stopAllAudio();

        });

        //Play any mp3 files
        $(document).on('click', '.eb-audio', function(e) {

            e.preventDefault();

            var a = $(this);
            var audio_file = $(this).data('audio');

            //audio functions only work on raw HTML objects
            audio = document.getElementById(audio_file);

            //Toggle off if this is the current audio running
            //Otherwise stop and play this clicked audio
            var clicked_was_playing = audio.isplaying;

            //Reset all audio in functions.js
            stopAllAudio();

            //play if this item was not already playing
            if(! clicked_was_playing) {
                audio.play();
                audio.isplaying = true;
            }
            
        });

        // set first page to current spread
        $(document).on('page_1_ContentLoaded', function() {
            setTimeout(function() {
                $('#page1').addClass('current-spread');
            }, 500);
        });
        
    });

$(function() {
  $('.lines .line').on('mouseenter', function() {
    const index = $(this).data('index');
    alert('Hovered line index: ' + index);
  });
});