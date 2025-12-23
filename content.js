// Configuration for what to hide
const config = {
  hideViews: true,
  hideLikes: true,
  hideSubscribers: true,
  hideCommentsCount: true,
  hideVideoCount: false,
  hideRecommendationStats: true
};

// Load saved settings
chrome.storage.sync.get([
  'hideViews',
  'hideLikes', 
  'hideSubscribers',
  'hideCommentsCount',
  'hideVideoCount',
  'hideRecommendationStats'
], (items) => {
  Object.assign(config, items);
  initObserver();
});

// MutationObserver to handle dynamically loaded content
function initObserver() {
  const observer = new MutationObserver(() => {
    hideStatistics();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Initial run
  hideStatistics();
}

function hideStatistics() {
  // Video view count
  if (config.hideViews) {
    document.querySelectorAll('span.ytd-video-view-count-renderer, yt-formatted-string[aria-label*="views"], #info-text span:nth-child(3)').forEach(el => {
      el.textContent = '•';
      el.style.filter = 'blur(3px)';
      el.style.opacity = '0.7';
    });
  }

  // Like/dislike buttons and counts
  if (config.hideLikes) {
    // Hide like count
    document.querySelectorAll('yt-formatted-string#text[aria-label*="like"], yt-formatted-string.segmented-like-dislike-button-view-model, #segmented-like-button yt-formatted-string').forEach(el => {
      el.textContent = '•';
      el.style.filter = 'blur(3px)';
      el.style.opacity = '0.7';
    });
    
    // Hide dislike count (if visible)
    document.querySelectorAll('#segmented-dislike-button yt-formatted-string').forEach(el => {
      el.textContent = '•';
      el.style.filter = 'blur(3px)';
      el.style.opacity = '0.7';
    });
  }

  // Channel subscriber count
  if (config.hideSubscribers) {
    document.querySelectorAll('#owner-sub-count, yt-formatted-string#subscriber-count, ytd-subscriber-count-renderer, span[aria-label*="subscribers"]').forEach(el => {
      el.textContent = '• subscribers';
      el.style.filter = 'blur(3px)';
      el.style.opacity = '0.7';
    });
  }

  // Comments count
  if (config.hideCommentsCount) {
    document.querySelectorAll('h2#count yt-formatted-string, yt-formatted-string.count-text, #count.ytd-comments-header-renderer').forEach(el => {
      el.textContent = 'Comments';
      el.style.filter = 'blur(3px)';
      el.style.opacity = '0.7';
    });
  }

  // Channel video count
  if (config.hideVideoCount) {
    document.querySelectorAll('yt-formatted-string[aria-label*="videos"]').forEach(el => {
      el.textContent = '•';
      el.style.filter = 'blur(3px)';
      el.style.opacity = '0.7';
    });
  }

  // Recommendation/shorts statistics
  if (config.hideRecommendationStats) {
    document.querySelectorAll('#metadata-line span:nth-child(1), ytd-thumbnail-overlay-side-panel-renderer, #overlays ytd-thumbnail-overlay-side-panel-renderer').forEach(el => {
      el.style.display = 'none';
    });
    
    // Hide shorts view counts
    document.querySelectorAll('span#overlay-text').forEach(el => {
      if (el.textContent.includes('views') || el.textContent.match(/\d/)) {
        el.style.display = 'none';
      }
    });
  }
}

// Listen for messages from popup to update settings
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateSettings') {
    Object.assign(config, request.settings);
    hideStatistics();
    sendResponse({success: true});
  }
});