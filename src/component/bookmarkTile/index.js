import { state } from '../state';
import { data } from '../data';
import { bookmark } from '../bookmark';
import { group } from '../group';
import { groupAndBookmark } from '../groupAndBookmark';

import { Button } from '../button';
import { Video } from '../video';
import { Modal } from '../modal';
import { StagedBookmark } from '../stagedBookmark';
import { StagedGroup } from '../stagedGroup';
import { BookmarkForm } from '../bookmarkForm';
import { icon } from '../icon';

import { node } from '../../utility/node';
import { complexNode } from '../../utility/complexNode';
import { clearChildNode } from '../../utility/clearChildNode';
import { isValidString } from '../../utility/isValidString';
import { trimString } from '../../utility/trimString';
import { isLottieJson } from '../../utility/isLottieJson';
import { sanitizeLottieJson } from '../../utility/sanitizeLottieJson';

import lottie from 'lottie-web';

const BookmarkTile = function({
  bookmarkData = {},
  preview = false,
  folderChild = false
} = {}) {

  bookmark.normalize.link(bookmarkData.link);

  this.data = bookmarkData;

  this.element = {
    bookmark: node('div|class:bookmark'),
    front: node('div|class:bookmark-front'),
    back: node('div|class:bookmark-back'),
    content: {
      link: node('a|class:bookmark-link,tabindex:1'),
      display: {
        wrap: node('div|class:bookmark-display-wrap'),
        display: node('div|class:bookmark-display'),
        visual: {
          visual: node('div|class:bookmark-display-visual'),
          letter: complexNode({ tag: 'div', text: bookmarkData.link.display.visual.letter.text, attr: [{ key: 'class', value: 'bookmark-display-visual-letter' }] }),
          icon: node('div|class:bookmark-display-visual-icon'),
          faIcon: node('div|class:' + bookmarkData.link.display.visual.icon.prefix + ' fa-' + bookmarkData.link.display.visual.icon.name),
          image: node('div|class:bookmark-display-visual-image'),
          svg: node('div|class:bookmark-display-visual-svg'),
          lottie: node('div|class:bookmark-display-visual-lottie')
        },
        name: {
          name: node('div|class:bookmark-display-name'),
          text: complexNode({ tag: 'div', text: bookmarkData.link.display.name.text, attr: [{ key: 'class', value: 'bookmark-display-name-text' }] })
        }
      },
      background: {
        wrap: node('div|class:bookmark-background-wrap'),
        image: node('div|class:bookmark-background-image'),
        video: node('div|class:bookmark-background-video')
      }
    },
    url: {
      url: node('div|class:bookmark-url'),
      text: node('span|class:bookmark-url-text')
    },
    folder: {
      shade: node('div|class:bookmark-folder-shade'),
      panel: node('div|class:bookmark-folder-panel'),
      chrome: node('div|class:bookmark-folder-panel-chrome'),
      header: node('div|class:bookmark-folder-panel-header'),
      back: node('button|class:bookmark-folder-panel-back,type:button,aria-label:Close folder'),
      title: node('div|class:bookmark-folder-panel-title'),
      name: node('div|class:bookmark-folder-panel-name'),
      body: node('div|class:bookmark-folder-panel-body'),
      grid: node('div|class:bookmark-folder-panel-grid'),
      drop: node('div|class:bookmark-folder-drop'),
      empty: node('div:Folder is empty|class:bookmark-folder-empty')
    },
    control: node('div|class:bookmark-control')
  };

  if (preview) { this.element.bookmark.classList.add('bookmark-preview'); };

  if (folderChild) { this.element.bookmark.classList.add('bookmark-folder-tile'); };

  this.isFolderChild = folderChild;

  this.element.bookmark.bookmarkData = bookmarkData;

  this.control = {};

  this.control.button = {
    left: new Button({
      text: 'Move this bookmark left',
      srOnly: true,
      iconName: 'arrowKeyboardLeft',
      style: ['link'],
      title: 'Move this bookmark left',
      classList: ['bookmark-control-button', 'bookmark-control-left'],
      func: () => {

        bookmarkData.position.destination.item--;

        if (bookmarkData.position.destination.item < 0) {
          bookmarkData.position.destination.item = 0;
        };

        if (bookmarkData.position.origin.folder || bookmarkData.position.origin.folder === 0) {
          bookmark.folder.remember({
            group: bookmarkData.position.origin.group,
            folder: bookmarkData.position.origin.folder
          });
        };

        bookmark.item.mod.move(bookmarkData);

        groupAndBookmark.render();

        data.save();

      }
    }),
    sort: new Button({
      text: 'Drag bookmark to reorder',
      srOnly: true,
      iconName: 'drag',
      style: ['link'],
      title: 'Drag bookmark to reorder',
      classList: ['bookmark-control-button', 'bookmark-control-sort']
    }),
    right: new Button({
      text: 'Move this bookmark right',
      srOnly: true,
      iconName: 'arrowKeyboardRight',
      style: ['link'],
      title: 'Move this bookmark right',
      classList: ['bookmark-control-button', 'bookmark-control-right'],
      func: () => {

        bookmarkData.position.destination.item++;

        if (bookmarkData.position.destination.item > bookmark.item.maxIndex(bookmarkData.position.destination)) {
          bookmarkData.position.destination.item = bookmark.item.maxIndex(bookmarkData.position.destination);
        };

        if (bookmarkData.position.origin.folder || bookmarkData.position.origin.folder === 0) {
          bookmark.folder.remember({
            group: bookmarkData.position.origin.group,
            folder: bookmarkData.position.origin.folder
          });
        };

        bookmark.item.mod.move(bookmarkData);

        groupAndBookmark.render();

        data.save();

      }
    }),
    edit: new Button({
      text: 'Edit this bookmark',
      srOnly: true,
      iconName: 'edit',
      style: ['link'],
      title: 'Edit this bookmark',
      classList: ['bookmark-control-button', 'bookmark-control-edit'],
      func: () => {

        let newBookmarkData = new StagedBookmark();

        newBookmarkData.link = JSON.parse(JSON.stringify(bookmarkData.link));

        newBookmarkData.position = JSON.parse(JSON.stringify(bookmarkData.position));

        newBookmarkData.type.existing = true;

        const bookmarkForm = new BookmarkForm({ bookmarkData: newBookmarkData });

        const editModal = new Modal({
          heading: isValidString(newBookmarkData.link.display.name.text) ? 'Edit ' + newBookmarkData.link.display.name.text : 'Edit unnamed bookmark',
          content: bookmarkForm.form(),
          successText: 'Save',
          width: (state.get.current().bookmark.style === 'block') ? 60 : 70,
          maxHeight: true,
          successAction: () => {

            switch (newBookmarkData.group.destination) {
              case 'new':

                newBookmarkData.position.destination.group = bookmark.all.length;
                newBookmarkData.position.destination.folder = null;

                const newGroupData = new StagedGroup();

                newGroupData.newGroup({
                  name: newBookmarkData.group.name
                });

                group.item.mod.add(newGroupData);

                break;
            };

            if (newBookmarkData.position.origin.folder || newBookmarkData.position.origin.folder === 0) {
              if (newBookmarkData.position.destination.group === newBookmarkData.position.origin.group) {
                bookmark.folder.remember({
                  group: newBookmarkData.position.origin.group,
                  folder: newBookmarkData.position.origin.folder
                });
              };
            };

            bookmark.item.mod.edit(newBookmarkData);

            bookmark.item.mod.propagate(newBookmarkData);

            groupAndBookmark.render();

            data.save();

          }
        });

        editModal.open();

        bookmarkForm.tab.update();

      }
    }),
    remove: new Button({
      text: 'Remove this bookmark',
      srOnly: true,
      iconName: 'cross',
      style: ['link'],
      title: 'Remove this bookmark',
      classList: ['bookmark-control-button', 'bookmark-control-remove'],
      func: () => {

        const removeModal = new Modal({
          heading: isValidString(bookmarkData.link.display.name.text) ? 'Remove ' + bookmarkData.link.display.name.text : 'Remove unnamed bookmark',
          content: 'Are you sure you want to remove this Bookmark? This can not be undone.',
          successText: 'Remove',
          width: 'small',
          successAction: () => {

            if (bookmarkData.position.origin.folder || bookmarkData.position.origin.folder === 0) {
              bookmark.folder.remember({
                group: bookmarkData.position.origin.group,
                folder: bookmarkData.position.origin.folder
              });
            };

            bookmark.item.mod.remove(bookmarkData);

            groupAndBookmark.render();

            data.save();

          }
        });

        removeModal.open();

      }
    })
  };

  this.control.disable = () => {

    for (var key in this.control.button) {
      this.control.button[key].disable();
    };

    this.control.searchState();

  };

  this.control.enable = () => {

    for (var key in this.control.button) {
      this.control.button[key].enable();
    };

    this.control.searchState();

  };

  this.control.searchState = () => {

    if (state.get.current().search) {
      this.control.button.left.disable();
      this.control.button.right.disable();
      this.control.button.sort.disable();
    } else if (state.get.current().bookmark.edit && !state.get.current().search) {
      this.control.button.left.enable();
      this.control.button.right.enable();
      this.control.button.sort.enable();
    };

  };

  this.folder = {
    open: false,
    sortable: null,
    countLabel: () => {
      const count = Array.isArray(bookmarkData.link.items) ? bookmarkData.link.items.length : 0;
      return '·· ' + count + ' ··';
    },
    positionData: () => {
      return {
        group: bookmarkData.position.origin.group,
        folder: bookmarkData.position.origin.item
      };
    },
    visibleItems: () => {
      const items = Array.isArray(bookmarkData.link.items) ? bookmarkData.link.items : [];

      if (state.get.current().search) {
        const matchedItems = items.filter((item) => item.searchMatch);

        if (matchedItems.length > 0) {
          return matchedItems;
        };
      };

      return items;
    },
    state: () => {
      this.element.bookmark.classList.toggle('is-bookmark-folder-open', this.folder.open);
      this.element.bookmark.classList.toggle('is-bookmark-folder-drop-target', this.folder.dropTarget);
      this.element.folder.shade.classList.toggle('is-bookmark-folder-shade-open', this.folder.open);
      this.element.folder.shade.classList.toggle('is-bookmark-folder-shade-edit', state.get.current().bookmark.edit);
      this.element.folder.panel.classList.toggle('is-bookmark-folder-panel-open', this.folder.open);
      this.element.folder.panel.classList.toggle('is-bookmark-folder-panel-edit', state.get.current().bookmark.edit);
      this.element.folder.panel.classList.toggle('is-bookmark-folder-panel-empty', this.folder.visibleItems().length === 0);
      this.element.content.link.setAttribute('aria-expanded', this.folder.open);
    },
    bindSort: () => {
      if (!this.folder.open || state.get.current().search || !state.get.current().bookmark.edit) {
        this.folder.destroySort();
        return;
      };

      if (this.folder.sortable) {
        this.folder.sortable.option('disabled', false);
        return;
      };

      bookmark.sort.container(this.element.folder.grid, this.folder.positionData());
      this.folder.sortable = bookmark.sort.sortable[bookmark.sort.sortable.length - 1];
    },
    destroySort: () => {
      if (this.folder.sortable) {
        this.folder.sortable.destroy();
        bookmark.sort.sortable = bookmark.sort.sortable.filter((item) => item !== this.folder.sortable);
        this.folder.sortable = null;
      };
    },
    refresh: () => {
      if (!this.folder.open) {
        return;
      };

      this.folder.render();
      this.folder.position();
      this.folder.state();
      this.folder.bindSort();
    },
    openMenu: () => {
      if (bookmark.folder.current && bookmark.folder.current !== this.folder) {
        bookmark.folder.current.close();
      };

      bookmark.folder.current = this.folder;
      bookmark.folder.currentPosition = this.folder.positionData();
      this.folder.open = true;
      this.folder.render();

      const body = document.querySelector('body');

      body.appendChild(this.element.folder.shade);
      body.appendChild(this.element.folder.panel);

      this.folder.position();

      requestAnimationFrame(() => {
        this.folder.state();
      });

      window.addEventListener('keydown', this.folder.keydown);
      window.addEventListener('resize', this.folder.viewportChange);
      this.folder.bindSort();
    },
    close: () => {
      if (!this.folder.open && !document.body.contains(this.element.folder.panel)) {
        return;
      };

      this.folder.open = false;
      this.folder.state();
      this.folder.destroySort();
      window.removeEventListener('keydown', this.folder.keydown);
      window.removeEventListener('resize', this.folder.viewportChange);

      if (bookmark.folder.current === this.folder) {
        bookmark.folder.current = false;
        bookmark.folder.currentPosition = false;
      };

      const removeLayer = () => {
        const body = document.querySelector('body');

        if (body.contains(this.element.folder.panel)) {
          body.removeChild(this.element.folder.panel);
        };

        if (body.contains(this.element.folder.shade)) {
          body.removeChild(this.element.folder.shade);
        };

        this.element.folder.panel.removeEventListener('transitionend', removeLayer);
      };

      this.element.folder.panel.addEventListener('transitionend', removeLayer);

      clearTimeout(this.folder.removeTimer);

      this.folder.removeTimer = setTimeout(removeLayer, 500);
    },
    toggle: () => {
      if (this.folder.open) {
        this.folder.close();
      } else {
        this.folder.openMenu();
      };
    },
    keydown: (event) => {
      if (event.key === 'Escape' || event.keyCode === 27) {
        this.folder.close();
      };
    },
    viewportChange: () => {
      if (this.folder.open) {
        this.folder.position();
      };
    },
    directionOrder: () => {
      switch (bookmarkData.link.folder.direction) {
        case 'up':
          return ['up', 'down', 'right', 'left'];

        case 'down':
          return ['down', 'up', 'right', 'left'];

        case 'right':
          return ['right', 'left', 'down', 'up'];

        case 'left':
          return ['left', 'right', 'down', 'up'];

        default:
          return ['down', 'up', 'right', 'left'];
      };
    },
    chooseDirection: (panelRect, anchorRect) => {
      const margin = this.folder.margin;
      const vWidth = window.innerWidth || document.documentElement.clientWidth;
      const vHeight = window.innerHeight || document.documentElement.clientHeight;
      const space = {
        up: anchorRect.top - margin,
        down: vHeight - anchorRect.bottom - margin,
        right: vWidth - anchorRect.right - margin,
        left: anchorRect.left - margin
      };
      const fits = {
        up: space.up >= panelRect.height,
        down: space.down >= panelRect.height,
        right: space.right >= panelRect.width,
        left: space.left >= panelRect.width
      };
      const order = this.folder.directionOrder();

      if (bookmarkData.link.folder.direction === 'auto') {
        const direction = Object.keys(space).sort((a, b) => space[b] - space[a]).find((item) => fits[item]);

        if (direction) {
          return direction;
        };
      };

      const preferredDirection = order.find((item) => fits[item]);

      if (preferredDirection) {
        return preferredDirection;
      };

      return Object.keys(space).sort((a, b) => space[b] - space[a])[0];
    },
    position: () => {
      const margin = this.folder.margin;
      const vWidth = window.innerWidth || document.documentElement.clientWidth;
      const vHeight = window.innerHeight || document.documentElement.clientHeight;
      const anchorRect = this.element.bookmark.getBoundingClientRect();
      let panelRect = this.element.folder.panel.getBoundingClientRect();
      let columns = parseInt(this.element.folder.panel.style.getPropertyValue('--bookmark-folder-panel-columns'));

      if (!columns || Number.isNaN(columns)) {
        columns = 1;
      };

      while (columns > 1 && panelRect.width > (vWidth - (margin * 2))) {
        columns--;
        this.element.folder.panel.style.setProperty('--bookmark-folder-panel-columns', columns);
        panelRect = this.element.folder.panel.getBoundingClientRect();
      };

      const direction = this.folder.chooseDirection(panelRect, anchorRect);
      let left = anchorRect.left + (anchorRect.width / 2) - (panelRect.width / 2);
      let top = anchorRect.bottom + margin;

      switch (direction) {
        case 'up':
          top = anchorRect.top - panelRect.height - margin;
          break;

        case 'down':
          top = anchorRect.bottom + margin;
          break;

        case 'right':
          left = anchorRect.right + margin;
          top = anchorRect.top + (anchorRect.height / 2) - (panelRect.height / 2);
          break;

        case 'left':
          left = anchorRect.left - panelRect.width - margin;
          top = anchorRect.top + (anchorRect.height / 2) - (panelRect.height / 2);
          break;
      };

      left = Math.max(margin, Math.min(left, vWidth - panelRect.width - margin));
      top = Math.max(margin, Math.min(top, vHeight - panelRect.height - margin));

      this.element.folder.panel.classList.remove('bookmark-folder-panel-direction-up');
      this.element.folder.panel.classList.remove('bookmark-folder-panel-direction-down');
      this.element.folder.panel.classList.remove('bookmark-folder-panel-direction-right');
      this.element.folder.panel.classList.remove('bookmark-folder-panel-direction-left');
      this.element.folder.panel.classList.add('bookmark-folder-panel-direction-' + direction);
      this.element.folder.panel.style.setProperty('--bookmark-folder-panel-left', left);
      this.element.folder.panel.style.setProperty('--bookmark-folder-panel-top', top);
    },
    render: () => {
      clearChildNode(this.element.folder.grid);

      if (!bookmark.folder.is(bookmarkData.link)) {
        return;
      };

      const folderItems = this.folder.visibleItems();
      const folderName = isValidString(bookmarkData.link.display.name.text) ? bookmarkData.link.display.name.text : 'Folder';
      const maxColumns = Math.max(1, Math.min(10, state.get.current().bookmark.folder.columns));

      this.element.folder.name.textContent = folderName;
      this.element.folder.empty.textContent = state.get.current().bookmark.edit ? 'Drag bookmarks here' : 'Folder is empty';
      this.element.folder.grid.bookmarkPosition = this.folder.positionData();
      this.element.folder.panel.style.setProperty('--bookmark-folder-panel-count', Math.max(1, folderItems.length));
      this.element.folder.panel.style.setProperty('--bookmark-folder-panel-columns', Math.min(maxColumns, Math.max(1, folderItems.length)));

      if (folderItems.length > 0) {
        folderItems.forEach((item, i) => {
          const folderBookmarkData = new StagedBookmark(item);

          folderBookmarkData.position.origin.group = bookmarkData.position.origin.group;
          folderBookmarkData.position.origin.folder = bookmarkData.position.origin.item;
          folderBookmarkData.position.origin.item = i;
          folderBookmarkData.position.destination.group = bookmarkData.position.origin.group;
          folderBookmarkData.position.destination.folder = bookmarkData.position.origin.item;
          folderBookmarkData.position.destination.item = i;

          const folderBookmark = new BookmarkTile({
            bookmarkData: folderBookmarkData,
            folderChild: true
          });

          folderBookmark.tile().style.setProperty('--bookmark-folder-item-index', i);
          folderBookmark.element.content.link.addEventListener('click', (event) => {
            if (state.get.current().bookmark.edit) {
              event.preventDefault();
            } else {
              this.folder.close();
            };
          });

          this.element.folder.grid.appendChild(folderBookmark.tile());
        });
      };

      if (!this.element.folder.chrome.contains(this.element.folder.header)) {
        this.element.folder.chrome.appendChild(this.element.folder.header);
      };

      if (!this.element.folder.chrome.contains(this.element.folder.body)) {
        this.element.folder.chrome.appendChild(this.element.folder.body);
      };

      if (!this.element.folder.body.contains(this.element.folder.grid)) {
        this.element.folder.body.appendChild(this.element.folder.grid);
      };

      if (!this.element.folder.panel.contains(this.element.folder.chrome)) {
        this.element.folder.panel.appendChild(this.element.folder.chrome);
      };

      if (folderItems.length > 0) {
        if (this.element.folder.body.contains(this.element.folder.empty)) {
          this.element.folder.body.removeChild(this.element.folder.empty);
        };
      } else if (!this.element.folder.body.contains(this.element.folder.empty)) {
        this.element.folder.body.appendChild(this.element.folder.empty);
      };
    },
    margin: 18,
    removeTimer: null,
    dropTarget: false
  };

  this.lottie = {
    player: false,
    hasData: () => {
      return isLottieJson(bookmarkData.link.display.visual.lottie && bookmarkData.link.display.visual.lottie.data);
    },
    destroy: () => {
      if (this.lottie.player) {
        this.lottie.player.destroy();
        this.lottie.player = false;
      };

      clearChildNode(this.element.content.display.visual.lottie);
    },
    mount: () => {
      this.lottie.destroy();

      if (!this.lottie.hasData()) {
        return;
      };

      const animationData = sanitizeLottieJson(bookmarkData.link.display.visual.lottie.data);

      this.lottie.player = lottie.loadAnimation({
        container: this.element.content.display.visual.lottie,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        animationData: animationData,
        rendererSettings: {
          preserveAspectRatio: 'xMidYMid meet',
          progressiveLoad: false
        }
      });

      this.lottie.player.addEventListener('DOMLoaded', () => {
        if (this.lottie.player) {
          this.lottie.player.goToAndStop(0, true);
        };
      });

      this.lottie.player.addEventListener('complete', () => {
        if (this.lottie.player) {
          this.lottie.player.goToAndStop(0, true);
        };
      });
    },
    playOnce: () => {
      if (!this.lottie.player || (!preview && state.get.current().bookmark.edit)) {
        return;
      };

      this.lottie.player.stop();
      this.lottie.player.goToAndPlay(0, true);
    }
  };

  this.style = (newBookmarkData) => {

    if (newBookmarkData) {
      bookmarkData = newBookmarkData;
      this.element.bookmark.bookmarkData = bookmarkData;
    };

    if (bookmark.folder.is(bookmarkData.link) && !preview) {
      this.element.content.link.setAttribute('href', '#');
      this.element.content.link.setAttribute('role', 'button');
      this.element.content.link.setAttribute('aria-haspopup', 'true');
      this.element.content.link.setAttribute('aria-expanded', this.folder.open);
    } else if (isValidString(bookmarkData.link.url) && !preview) {
      this.element.content.link.setAttribute('href', trimString(bookmarkData.link.url));
    } else {
      this.element.content.link.setAttribute('href', '#');
    };

    if (state.get.current().bookmark.newTab && !preview && !bookmark.folder.is(bookmarkData.link)) {
      this.element.content.link.setAttribute('target', '_blank');
    };

    if (!preview) {
      this.element.bookmark.style.setProperty('--bookmark-transition-delay', bookmarkData.position.origin.item);
    };

    this.element.bookmark.classList.toggle('is-bookmark-folder', bookmark.folder.is(bookmarkData.link));
    this.element.bookmark.classList.toggle('is-bookmark-visual-animation', !!bookmarkData.link.display.visual.animation && bookmarkData.link.display.visual.type !== 'lottie');

    if (bookmarkData.link.display.visual.type !== 'lottie') {
      this.lottie.destroy();
    };

    if (bookmark.folder.is(bookmarkData.link)) {
      this.element.url.text.textContent = this.folder.countLabel();
      this.element.url.text.title = this.folder.countLabel();
    }

    this.element.bookmark.style.setProperty('--theme-bookmark-item-opacity', bookmarkData.link.color.opacity);

    if (bookmarkData.link.color.opacity < 100) {
      this.element.bookmark.style.setProperty('--bookmark-clip-padding', 0);
    };

    if (bookmarkData.link.color.opacity < 40) {

      this.element.bookmark.classList.add('is-bookmark-opacity-low');

    } else {

      this.element.bookmark.classList.remove('is-bookmark-opacity-low');

    };

    if (preview) {
      const alignment = ['top-left', 'top-center', 'top-right', 'center-left', 'center-center', 'center-right', 'bottom-left', 'bottom-center', 'bottom-right'];

      alignment.forEach((item, i) => {
        this.element.bookmark.classList.remove('is-bookmark-alignment-' + item);
      });
      const order = ['visual-name', 'name-visual'];

      order.forEach((item, i) => {
        this.element.bookmark.classList.remove('is-bookmark-order-' + item);
      });
      const direction = ['vertical', 'horizontal'];

      direction.forEach((item, i) => {
        this.element.bookmark.classList.remove('is-bookmark-direction-' + item);
      });
    };

    this.element.bookmark.classList.add('is-bookmark-alignment-' + bookmarkData.link.display.alignment);

    this.element.bookmark.classList.add('is-bookmark-order-' + bookmarkData.link.display.order);

    this.element.bookmark.classList.add('is-bookmark-direction-' + bookmarkData.link.display.direction);

    this.element.bookmark.style.setProperty('--bookmark-display-translate-x', bookmarkData.link.display.translate.x);

    this.element.bookmark.style.setProperty('--bookmark-display-translate-y', bookmarkData.link.display.translate.y);

    this.element.bookmark.style.setProperty('--bookmark-display-rotate', bookmarkData.link.display.rotate);

    this.element.bookmark.style.setProperty('--bookmark-display-gutter', bookmarkData.link.display.gutter);

    this.element.bookmark.style.setProperty('--bookmark-display-visual-size', bookmarkData.link.display.visual.size);

    this.element.bookmark.style.setProperty('--bookmark-display-visual-image-url', 'url("' + trimString(bookmarkData.link.display.visual.image.url) + '")');
    this.element.bookmark.style.setProperty('--bookmark-display-visual-svg-url', isValidString(bookmarkData.link.display.visual.svg.data) ? 'url("' + trimString(bookmarkData.link.display.visual.svg.data) + '")' : 'none');

    this.element.bookmark.style.setProperty('--bookmark-display-name-size', bookmarkData.link.display.name.size);

    this.element.bookmark.style.setProperty('--bookmark-border', bookmarkData.link.border);

    if (bookmarkData.link.accent.by == 'custom') {

      this.element.bookmark.style.setProperty('--theme-accent-rgb-r', bookmarkData.link.accent.rgb.r);

      this.element.bookmark.style.setProperty('--theme-accent-rgb-g', bookmarkData.link.accent.rgb.g);

      this.element.bookmark.style.setProperty('--theme-accent-rgb-b', bookmarkData.link.accent.rgb.b);

      this.element.bookmark.style.setProperty('--theme-accent', 'var(--theme-accent-rgb-r), var(--theme-accent-rgb-g), var(--theme-accent-rgb-b)');

      this.element.bookmark.style.setProperty('--theme-accent-text', '0, 0%, calc(((((var(--theme-accent-rgb-r) * var(--theme-t-r)) + (var(--theme-accent-rgb-g) * var(--theme-t-g)) + (var(--theme-accent-rgb-b) * var(--theme-t-b))) / 255) - var(--theme-t)) * -10000000%)');

      this.element.bookmark.style.setProperty('--bookmark-display-visual-color', 'var(--theme-accent)');

    };

    if (bookmarkData.link.display.visual.shadow.size > 0) {

      this.element.bookmark.style.setProperty('--bookmark-display-visual-shadow-size', bookmarkData.link.display.visual.shadow.size);

      this.element.bookmark.style.setProperty('--bookmark-display-visual-shadow-offset', '0.1');

      this.element.bookmark.style.setProperty('--bookmark-display-visual-shadow-blur', '0.1');

      this.element.bookmark.style.setProperty('--bookmark-display-visual-shadow-opacity', '0.1');

      this.element.bookmark.style.setProperty(
        '--bookmark-display-visual-shadow',
        '0 ' +
        'calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-offset) * 8)) * 0.01em) ' +
        'calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-blur) * 8))  * 0.01em)' +
        'rgba(0, 0, 0, calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-opacity) / 25) * 1))), ' +
        '0 ' +
        'calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-offset) * 16)) * 0.01em) ' +
        'calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-blur) * 16))  * 0.01em)' +
        'rgba(0, 0, 0, calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-opacity) / 25) * 2))), ' +
        '0 ' +
        'calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-offset) * 32)) * 0.01em) ' +
        'calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-blur) * 32))  * 0.01em)' +
        'rgba(0, 0, 0, calc(var(--bookmark-display-visual-shadow-size) * calc(calc(var(--bookmark-display-visual-shadow-opacity) / 25) * 3)))'
      );

    } else {

      this.element.bookmark.style.removeProperty('--bookmark-display-visual-shadow-size');

      this.element.bookmark.style.removeProperty('--bookmark-display-visual-shadow-offset');

      this.element.bookmark.style.removeProperty('--bookmark-display-visual-shadow-blur');

      this.element.bookmark.style.removeProperty('--bookmark-display-visual-shadow-opacity');

      this.element.bookmark.style.removeProperty('--bookmark-display-visual-shadow');

    };

    if (bookmarkData.link.color.by == 'custom') {

      this.element.bookmark.style.setProperty('--theme-color-r', bookmarkData.link.color.rgb.r);

      this.element.bookmark.style.setProperty('--theme-color-g', bookmarkData.link.color.rgb.g);

      this.element.bookmark.style.setProperty('--theme-color-b', bookmarkData.link.color.rgb.b);

      this.element.bookmark.style.setProperty('--theme-color-h', bookmarkData.link.color.hsl.h);

      this.element.bookmark.style.setProperty('--theme-color-s', bookmarkData.link.color.hsl.s);

      this.element.bookmark.style.setProperty('--theme-color-l', bookmarkData.link.color.hsl.l);

      this.element.bookmark.style.setProperty('--theme-color', bookmarkData.link.color.hsl.h + ', ' + bookmarkData.link.color.hsl.s + '%, ' + bookmarkData.link.color.hsl.l + '%');

      this.element.bookmark.style.setProperty('--theme-color-text', '0, 0%, calc(((((var(--theme-color-r) * var(--theme-t-r)) + (var(--theme-color-g) * var(--theme-t-g)) + (var(--theme-color-b) * var(--theme-t-b))) / 255) - var(--theme-t)) * -10000000%)');

      this.element.bookmark.style.setProperty('--bookmark-color', 'var(--theme-color)');

      this.element.bookmark.style.setProperty('--bookmark-color-focus-hover', 'var(--theme-color)');

      this.element.bookmark.style.setProperty('--bookmark-display-visual-color-focus-hover', 'var(--theme-color-text)');

      this.element.bookmark.style.setProperty('--bookmark-display-name-color', 'var(--theme-color-text)');

      this.element.bookmark.style.setProperty('--bookmark-display-name-color-focus-hover', 'var(--theme-color-text)');

      this.element.bookmark.style.setProperty('--button-link-text', 'var(--theme-color-text)');

      this.element.bookmark.style.setProperty('--button-link-text-focus-hover', 'var(--theme-color-text)');

      this.element.bookmark.style.setProperty('--button-link-text-active', 'var(--theme-color-text)');

    };

    if (bookmarkData.link.background.show) {
      this.element.bookmark.style.setProperty('--bookmark-background-opacity', bookmarkData.link.background.opacity);

      switch (bookmarkData.link.background.type) {
        case 'image':
          if (isValidString(bookmarkData.link.background.image.url)) {
            this.element.bookmark.style.setProperty('--bookmark-background-image-url', 'url("' + trimString(bookmarkData.link.background.image.url) + '")');
          };
          break;
      };
    };

    if (bookmarkData.link.shape.tall) {
      this.element.bookmark.classList.add('bookmark-tall');
    };

    if (bookmarkData.link.shape.wide) {
      this.element.bookmark.classList.add('bookmark-wide');
    };

    this.folder.render();

  };

  this.assemble = () => {

    if (bookmarkData.link.display.visual.show || bookmarkData.link.display.name.show) {
      if (bookmarkData.link.display.visual.show) {
        switch (bookmarkData.link.display.visual.type) {
          case 'letter':
            if (isValidString(bookmarkData.link.display.visual.letter.text)) {
              this.element.content.display.visual.visual.appendChild(this.element.content.display.visual.letter);
              this.element.content.display.display.appendChild(this.element.content.display.visual.visual);
            };
            break;

          case 'icon':
            if (isValidString(bookmarkData.link.display.visual.icon.name)) {
              this.element.content.display.visual.icon.appendChild(this.element.content.display.visual.faIcon);
              this.element.content.display.visual.visual.appendChild(this.element.content.display.visual.icon);
              this.element.content.display.display.appendChild(this.element.content.display.visual.visual);
            };
            break;

          case 'image':
            if (isValidString(bookmarkData.link.display.visual.image.url)) {
              this.element.content.display.visual.visual.appendChild(this.element.content.display.visual.image);
              this.element.content.display.display.appendChild(this.element.content.display.visual.visual);
            };
            break;

          case 'svg':
            if (isValidString(bookmarkData.link.display.visual.svg.data)) {
              this.element.content.display.visual.visual.appendChild(this.element.content.display.visual.svg);
              this.element.content.display.display.appendChild(this.element.content.display.visual.visual);
            };
            break;

          case 'lottie':
            if (this.lottie.hasData()) {
              this.element.content.display.visual.visual.appendChild(this.element.content.display.visual.lottie);
              this.element.content.display.display.appendChild(this.element.content.display.visual.visual);
              this.lottie.mount();
            };
            break;
        };
      };

      if (bookmarkData.link.display.name.show && isValidString(bookmarkData.link.display.name.text)) {
        this.element.content.display.name.name.appendChild(this.element.content.display.name.text);
        this.element.content.display.display.appendChild(this.element.content.display.name.name);
      };

      this.element.content.display.wrap.appendChild(this.element.content.display.display);

      this.element.content.link.appendChild(this.element.content.display.wrap);
    };

    if (bookmarkData.link.background.show) {

      switch (bookmarkData.link.background.type) {

        case 'image':

          this.element.content.background.wrap.appendChild(this.element.content.background.image);

          break;

        case 'video':

          this.element.content.background.wrap.appendChild(this.element.content.background.video);

          if (isValidString(bookmarkData.link.background.video.url)) {

            this.video = new Video({
              url: bookmarkData.link.background.video.url
            });

            this.element.content.background.video.appendChild(this.video.video);

          };

          break;
      };

      this.element.content.link.appendChild(this.element.content.background.wrap);

    };

    this.element.bookmark.appendChild(this.element.front);

    this.element.bookmark.appendChild(this.element.back);

    this.element.front.appendChild(this.element.content.link);

    this.element.folder.back.appendChild(icon.render('arrowKeyboardLeft'));
    this.element.folder.title.appendChild(this.element.folder.name);
    this.element.folder.header.appendChild(this.element.folder.back);
    this.element.folder.header.appendChild(this.element.folder.title);

    this.element.content.link.addEventListener('click', (event) => {
      if (bookmark.folder.is(bookmarkData.link) && !preview) {
        event.preventDefault();

        if (!folderChild) {
          this.folder.toggle();
        };
      };
    });

    this.element.folder.back.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.folder.close();
    });

    this.element.folder.drop.addEventListener('click', (event) => {
      if (bookmark.folder.is(bookmarkData.link) && state.get.current().bookmark.edit && !preview && !folderChild) {
        event.preventDefault();
        event.stopPropagation();
        this.folder.toggle();
      };
    });

    this.element.folder.drop.addEventListener('dragenter', (event) => {
      if (bookmark.folder.is(bookmarkData.link) && state.get.current().bookmark.edit) {
        this.folder.dropTarget = true;
        this.folder.state();
      };
    });

    this.element.folder.drop.addEventListener('dragleave', (event) => {
      if (bookmark.folder.is(bookmarkData.link) && state.get.current().bookmark.edit) {
        this.folder.dropTarget = false;
        this.folder.state();
      };
    });

    this.element.folder.drop.addEventListener('drop', (event) => {
      if (bookmark.folder.is(bookmarkData.link) && state.get.current().bookmark.edit) {
        this.folder.dropTarget = false;
        this.folder.state();
      };
    });

    this.element.folder.shade.addEventListener('click', () => {
      this.folder.close();
    });

    this.element.bookmark.addEventListener('mouseenter', () => {
      this.lottie.playOnce();
    });

    this.element.bookmark.addEventListener('focusin', () => {
      this.lottie.playOnce();
    });

    if (bookmark.folder.is(bookmarkData.link)) {
      this.element.front.appendChild(this.element.folder.drop);
    };

    this.element.control.appendChild(this.control.button.left.button);

    this.element.control.appendChild(this.control.button.sort.button);

    this.element.control.appendChild(this.control.button.right.button);

    this.element.control.appendChild(this.control.button.edit.button);

    this.element.control.appendChild(this.control.button.remove.button);

    this.element.back.appendChild(this.element.control);

    if (bookmark.folder.is(bookmarkData.link)) {

      this.element.back.appendChild(this.element.url.url);

      this.element.url.url.appendChild(this.element.url.text);

    } else if (isValidString(bookmarkData.link.url)) {

      this.element.url.text.textContent = trimString(bookmarkData.link.url).replace(/^https?\:\/\//i, '').replace('www.', '').replace(/\/+$/, '');

      this.element.url.text.title = trimString(bookmarkData.link.url);

      this.element.url.url.appendChild(this.element.url.text);

      this.element.back.appendChild(this.element.url.url);

    };

    if (state.get.current().bookmark.edit) {
      this.control.enable();
    } else {
      this.control.disable();
    };

  };

  this.tile = () => {

    return this.element.bookmark;

  };

  this.update = (newBookmarkData) => {

    this.style(newBookmarkData);

  };

  this.video = false;

  this.assemble();

  this.style();

};

export { BookmarkTile };
