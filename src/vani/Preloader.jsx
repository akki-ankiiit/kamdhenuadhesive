"use client";
import React from 'react'
import { Line, U, Video } from './ui'
import KamdhenuLogo from './KamdhenuLogo'
import { PRELOADER_WORDS } from './data'

export default function Preloader() {
  return (
    <div className="new-preloader" data-preloader="" role="status">
      <div className="new-preloader_c theme_on-light">
        <div className="new-preloader_t">
          <U n={8} className="b-mob" />
          <U n={8} />
          <div className="grid">
            <div className="new-preloader_logo_p2" />
            <div className="new-preloader_logo_p3">
              <div
                className="new-preloader_logo_c"
                data-prevent-flicker=""
                data-preloader-logo=""
                data-el="ctn"
                data-flip-id="auto-5"
              >
                <div className="logo w-embed">
                  <KamdhenuLogo />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="new-preloader_c_c h1 text-dark">
          <U n={8} />
          <div className="new-preloader_c_c_cell is-top">
            <div className="grid">
              <span className="new-preloader_title-p3_c4" />
              <span className="new-preloader_m new-preloader_m1" />
              <span className="new-preloader_m new-preloader_m2" />
            </div>
          </div>
          <div className="new-preloader_c_c_cell">
            <div className="grid">
              <span className="new-preloader_title-p3_c1" />
            </div>
          </div>
          <div className="new-preloader_c_c_cell">
            <div className="grid">
              <span className="new-preloader_title-p1" data-el="h" data-prevent-flicker="" />
              <div className="new-preloader_logo_p1" />
              <span className="new-preloader_title-p2_c1">
                <span className="new-preloader_title_w1" data-flip-id="auto-1">
                  {PRELOADER_WORDS[0]}
                </span>
              </span>
              <span className="new-preloader_title-p2_c2">
                <span className="new-preloader_title_w2" data-flip-id="auto-2">
                  {PRELOADER_WORDS[1]}
                </span>
              </span>
              <span className="new-preloader_title-p2_c3">
                <span className="new-preloader_title_w3" data-flip-id="auto-3">
                  {PRELOADER_WORDS[2]}
                </span>
              </span>
              <span className="new-preloader_title-p2_c4">
                <span className="new-preloader_title_w4" data-flip-id="auto-4">
                  {PRELOADER_WORDS[3]}
                </span>
              </span>
              <span className="new-preloader_title-p3_c2" />
              <div className="new-preloader_img-w">
                <div className="new-preloader_img">
                  <div className="img-w">
                    <video
                      poster="/videos/hero-poster.webp"
                      className="video"
                      preload="auto"
                      muted
                      playsInline
                      loop
                      disablePictureInPicture
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="new-preloader_c_c_cell" />
          <div className="new-preloader_c_c_cell is-bot">
            <div className="grid">
              <span className="new-preloader_title-p3_c3" />
              <span className="new-preloader_m new-preloader_m3" />
              <span className="new-preloader_m new-preloader_m4" />
            </div>
          </div>
          <U n={8} />
        </div>
        <div className="new-preloader_loader">
          <div className="grid">
            <div className="new-preloader_loader_label">
              <div className="h3 text-dark" data-prevent-flicker="" data-el="p">
                Loading
              </div>
            </div>
            <div className="new-preloader_loader_percent">
              <div className="h3 text-dark" data-prevent-flicker="" data-preloader-percent="" data-el="p">
                00%
              </div>
            </div>
          </div>
          <div className="new-preloader_loader_line">
            <Line shape="h" variant="10" />
          </div>
        </div>
      </div>
      <div className="preloader_bg">
        <div className="grid-c fill theme_on-light">
          <div className="preloader_bg_line-1">
            <Line shape="v" variant="10" />
          </div>
          <div className="preloader_bg_line-2">
            <Line shape="v" variant="10" />
          </div>
          <div className="preloader_bg_line-3">
            <Line shape="v" variant="10" />
          </div>
        </div>
      </div>
      <div className="preloader_shadow">
        <Video
          sources={[["/assets/shadow_leaves.webm", "video/webm"], ["/assets/shadow_leaves.mp4", "video/mp4"]]}
          poster="/assets/6a01262c1c587d087a9ea11b_shadow_leaves_01.webp"
          className="video h-auto"
          preload="auto"
          disablePictureInPicture
          autoPlay
        />
      </div>
    </div>
  )
}
