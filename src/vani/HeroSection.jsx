"use client";
import React from 'react'
import Link from 'next/link'
import { Video } from './ui'
import { HERO } from './data'
import SiteCursor from '@/SiteCursor'

export default function HeroSection() {
  return (
    <div className="s-w">
      <section className="section theme_on-color" id="hero" data-bg="color" data-parallax-s-out="">
        <div className="container">
          <div className="hero-w">
            <div className="hero-s">
              <div className="hero-s_t" />
              <div className="hero-s_b">
                <div className="grid">
                  <div className="hero-s_title">
                    <div className="hero-s_title_">
                      <h1 className="h1 hero-s_title_h text-dark">
                        India&apos;s Highest Quality <em>Tile Adhesive</em> Brand
                      </h1>
                    </div>
                    <p className="l1 hero-s_sub text-dark">
                      Engineered for stronger bonds, cleaner finishes and tiles that stay put for decades, on every
                      floor, wall and facade.
                    </p>
                    <div className="hero-s_actions">
                      <Link href="#products" className="btn orange">
                        <span>Explore products</span>
                      </Link>
                      <Link href="/calculator" className="btn outline">
                        <span>Calculate coverage</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="w_bg">
              <div className="img-over-grad x3 top _30" />
              <div className="smart-bg-cms w-dyn-list">
                <div className="smart-bg-cms_list w-dyn-items" role="list">
                  <div className="smart-bg-cms_list_item w-dyn-item" role="listitem">
                    <div className="smart-bg-card">
                      <div className="img-or-video" data-video-playpause="">
                        <div className="img-or-video_video">
                          <div className="video-w">
                            <Video
                              src={HERO.video}
                              portraitSrc="/videos/hero-portrait.mp4"
                              av1Src="/videos/hero-av1.mp4"
                              className="video"
                              poster="/videos/hero-poster.webp"
                              preload="auto"
                              disablePictureInPicture
                              aria-label="Kamdhenu Adhesive tile adhesive application"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="img-over-grad x5 bot _30" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <SiteCursor />
      </section>
    </div>
  )
}
