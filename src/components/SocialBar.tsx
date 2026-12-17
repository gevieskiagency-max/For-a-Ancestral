import React from 'react';
import { Instagram, MessageCircle, Youtube, Music2, ArrowUpRight } from 'lucide-react';
import { SocialChannelId, SocialLinkConfig, UtmAttribution } from '../types/portal';
import { appendUtmToUrl, buildWhatsAppUrl } from '../utils/utm';
import { trackConversion } from '../utils/analytics';
import { WHATSAPP_MESSAGES } from '../config/officialLinks';
import { sanitizeSafeUrl } from '../utils/validation';

interface SocialBarProps {
  socialLinks: SocialLinkConfig[];
  whatsappPhone: string;
  utm: UtmAttribution;
  variant?: 'hero' | 'compact';
}

function getChannelIcon(id: SocialChannelId) {
  switch (id) {
    case 'instagram':
      return Instagram;
    case 'whatsapp':
      return MessageCircle;
    case 'youtube':
      return Youtube;
    case 'tiktok':
      return Music2;
  }
}

export const SocialBar: React.FC<SocialBarProps> = ({
  socialLinks,
  whatsappPhone,
  utm,
  variant = 'hero',
}) => {
  const trackChannelClick = (channel: SocialLinkConfig) => {
    switch (channel.id) {
      case 'whatsapp':
        trackConversion('whatsapp_comercial_click', `SocialBar (${variant})`, utm);
        break;
      case 'instagram':
        trackConversion('instagram_click', `SocialBar (${variant})`, utm);
        break;
      case 'youtube':
        trackConversion('youtube_click', `SocialBar (${variant})`, utm);
        break;
      case 'tiktok':
        trackConversion('tiktok_click', `SocialBar (${variant})`, utm);
        break;
    }
  };

  const resolveChannelUrl = (channel: SocialLinkConfig): string => {
    if (channel.id === 'whatsapp') {
      const fullPhoneUrl = whatsappPhone
        ? buildWhatsAppUrl(whatsappPhone, WHATSAPP_MESSAGES.atendimentoGeral)
        : '';
      return fullPhoneUrl || sanitizeSafeUrl(channel.url);
    }
    const clean = sanitizeSafeUrl(channel.url);
    return clean ? appendUtmToUrl(clean, utm, 'portal_social') : '';
  };

  if (variant === 'compact') {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        {socialLinks.map((channel) => {
          const Icon = getChannelIcon(channel.id);
          const targetUrl = resolveChannelUrl(channel);

          if (!targetUrl) {
            return (
              <span
                key={channel.id}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D99B26]/15 bg-[#121914] px-3 py-2 text-xs font-medium text-[#B4AA99]/75 min-h-[40px]"
              >
                <Icon className="h-4 w-4 text-[#D99B26]/70" />
                <span>{channel.label}</span>
                <span className="text-[10px]">· em breve</span>
              </span>
            );
          }

          return (
            <a
              key={channel.id}
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackChannelClick(channel)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D99B26]/25 bg-[#151D17] px-3 py-2 text-xs font-medium text-[#F2ECE1] hover:border-[#D99B26]/60 hover:text-[#E8B145] transition-colors min-h-[40px]"
              aria-label={`Abrir ${channel.label}`}
            >
              <Icon className="h-4 w-4 text-[#D99B26]" />
              <span>{channel.label}</span>
            </a>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {socialLinks.map((channel) => {
        const Icon = getChannelIcon(channel.id);
        const targetUrl = resolveChannelUrl(channel);

        if (!targetUrl) {
          return (
            <div
              key={channel.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#D99B26]/15 bg-[#121914]/70 px-4 py-3 text-left min-h-[52px] opacity-80"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className="h-5 w-5 shrink-0 text-[#D99B26]/75" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F2ECE1] truncate">
                    {channel.label}
                  </div>
                  <div className="text-[11px] text-[#B4AA99] truncate">Em breve</div>
                </div>
              </div>
            </div>
          );
        }

        return (
          <a
            key={channel.id}
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackChannelClick(channel)}
            className="group flex items-center justify-between gap-3 rounded-xl border border-[#D99B26]/25 bg-[#121914]/90 px-4 py-3 text-left hover:border-[#E8B145]/60 hover:bg-[#18221B] active:scale-[0.99] transition-all duration-150 min-h-[52px]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className="h-5 w-5 shrink-0 text-[#D99B26] group-hover:text-[#E8B145] transition-colors" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#F2ECE1] truncate">
                  {channel.label}
                </div>
                <div className="text-[11px] text-[#B4AA99] truncate">
                  {channel.handle}
                </div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#B4AA99] group-hover:text-[#E8B145] transition-colors" />
          </a>
        );
      })}
    </div>
  );
};
