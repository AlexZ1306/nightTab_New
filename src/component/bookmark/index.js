import { state } from '../state';
import { data } from '../data';
import { layout } from '../layout';
import { group } from '../group';
import { header } from '../header';
import { bookmarkDefault } from '../bookmarkDefault';
import { bookmarkPreset } from '../bookmarkPreset';
import { groupAndBookmark } from '../groupAndBookmark';

import { BookmarkTile } from '../bookmarkTile';
import { GroupEmpty } from '../groupEmpty';
import { BookmarkForm } from '../bookmarkForm';
import { StagedBookmark } from '../stagedBookmark';
import { StagedGroup } from '../stagedGroup';
import { Modal } from '../modal';

import { node } from '../../utility/node';
import { clearChildNode } from '../../utility/clearChildNode';
import { applyCSSVar } from '../../utility/applyCSSVar';
import { applyCSSClass } from '../../utility/applyCSSClass';
import { applyCSSState } from '../../utility/applyCSSState';
import { set } from '../../utility/set';
import { get } from '../../utility/get';
import { sortArrayOfObject } from '../../utility/sortArrayOfObject';

import Sortable from 'sortablejs';

import './index.css';

const bookmark = {};

bookmark.element = {
  area: node('div|class:bookmark-area'),
  group: node('div|class:bookmark-group')
};

bookmark.all = bookmarkPreset.get();

bookmark.factory = {
  link: () => {
    return JSON.parse(JSON.stringify(bookmarkDefault));
  },
  folder: () => {
    const link = bookmark.factory.link();

    link.type = 'folder';
    link.url = '';
    link.folder.direction = 'auto';
    link.display.name.text = 'Folder';
    link.display.visual.type = 'icon';
    link.display.visual.letter.text = 'F';
    link.display.visual.icon = { name: 'folder', prefix: 'fas', label: 'Folder' };
    link.items = [];

    return link;
  }
};

bookmark.folder = {
  current: false,
  currentPosition: false,
  pending: false,
  is: (link) => {
    return link && link.type === 'folder';
  },
  remember: (position = false) => {
    bookmark.folder.pending = position ? bookmark.position.normalize(position) : false;
  },
  restore: () => {
    if (!bookmark.folder.pending) {
      return;
    };

    const folderPosition = bookmark.position.normalize(bookmark.folder.pending);

    bookmark.folder.pending = false;

    const folderTile = bookmark.tile.current.find((item) => {
      return bookmark.folder.is(item.data.link) &&
        item.data.position.origin.group === folderPosition.group &&
        item.data.position.origin.item === folderPosition.folder;
    });

    if (folderTile) {
      folderTile.folder.openMenu();
    };
  }
};

bookmark.position = {
  normalize: (position = {}) => {
    return {
      group: (typeof position.group === 'number') ? position.group : 0,
      folder: (typeof position.folder === 'number') ? position.folder : null,
      item: (typeof position.item === 'number') ? position.item : 0
    };
  },
  clone: (position = {}) => {
    return JSON.parse(JSON.stringify(bookmark.position.normalize(position)));
  },
  sameList: (a = {}, b = {}) => {
    const origin = bookmark.position.normalize(a);
    const destination = bookmark.position.normalize(b);

    return origin.group === destination.group && origin.folder === destination.folder;
  }
};

bookmark.drag = {
  active: false,
  start: () => {
    bookmark.drag.active = true;
    document.documentElement.classList.add('is-bookmark-dragging');
  },
  end: () => {
    bookmark.drag.active = false;
    document.documentElement.classList.remove('is-bookmark-dragging');

    bookmark.tile.current.forEach((item, i) => {
      if (item.folder && item.folder.dropTarget) {
        item.folder.dropTarget = false;
        item.folder.state();
      };
    });
  }
};

bookmark.each = {
  link: (callback, items = false) => {
    const walk = (linkList) => {
      linkList.forEach((link, i) => {
        callback(link, i, linkList);

        if (bookmark.folder.is(link) && Array.isArray(link.items)) {
          walk(link.items);
        };
      });
    };

    if (items) {
      walk(items);
    } else {
      bookmark.all.forEach((groupItem, i) => {
        if (Array.isArray(groupItem.items)) {
          walk(groupItem.items);
        };
      });
    };
  }
};

bookmark.normalize = {
  link: (link) => {
    if (!link.type) {
      link.type = 'bookmark';
    };

    if (!link.display) {
      link.display = JSON.parse(JSON.stringify(bookmarkDefault.display));
    };

    if (!link.display.visual) {
      link.display.visual = JSON.parse(JSON.stringify(bookmarkDefault.display.visual));
    };

    if (typeof link.display.visual.animation !== 'boolean') {
      link.display.visual.animation = bookmarkDefault.display.visual.animation;
    };

    if (!link.display.visual.image) {
      link.display.visual.image = JSON.parse(JSON.stringify(bookmarkDefault.display.visual.image));
    };

    if (!link.display.visual.svg) {
      link.display.visual.svg = JSON.parse(JSON.stringify(bookmarkDefault.display.visual.svg));
    };

    if (typeof link.display.visual.svg.data !== 'string') {
      link.display.visual.svg.data = bookmarkDefault.display.visual.svg.data;
    };

    if (typeof link.display.visual.svg.file !== 'string') {
      link.display.visual.svg.file = bookmarkDefault.display.visual.svg.file;
    };

    if (!link.display.visual.lottie) {
      link.display.visual.lottie = JSON.parse(JSON.stringify(bookmarkDefault.display.visual.lottie));
    };

    if (!('data' in link.display.visual.lottie)) {
      link.display.visual.lottie.data = bookmarkDefault.display.visual.lottie.data;
    };

    if (typeof link.display.visual.lottie.file !== 'string') {
      link.display.visual.lottie.file = bookmarkDefault.display.visual.lottie.file;
    };

    if (!link.folder) {
      link.folder = JSON.parse(JSON.stringify(bookmarkDefault.folder));
    };

    if (!link.folder.direction) {
      link.folder.direction = bookmarkDefault.folder.direction;
    };

    if (!Array.isArray(link.items)) {
      link.items = [];
    };

    if (bookmark.folder.is(link)) {
      link.url = '';

      link.items.forEach((item, i) => {
        bookmark.normalize.link(item);
      });
    };

    return link;
  },
  all: () => {
    bookmark.all.forEach((groupItem, i) => {
      if (!Array.isArray(groupItem.items)) {
        groupItem.items = [];
      };

      groupItem.items.forEach((item, i) => {
        bookmark.normalize.link(item);
      });
    });
  }
};

bookmark.area = {
  render: () => {

    bookmark.element.area.appendChild(bookmark.element.group);

    layout.element.bookmark.appendChild(bookmark.element.area);

  }
};

bookmark.tile = {
  current: []
};

bookmark.state = {
  normalize: () => {
    const bookmarkDefaultState = state.get.default().bookmark;
    const defaultFolderColor = bookmarkDefaultState.folder.color;

    if (!state.get.current().bookmark.folder) {
      state.get.current().bookmark.folder = JSON.parse(JSON.stringify(bookmarkDefaultState.folder));
    };

    if (typeof state.get.current().bookmark.folder.radius !== 'number') {
      state.get.current().bookmark.folder.radius = bookmarkDefaultState.folder.radius;
    };

    if (typeof state.get.current().bookmark.folder.size !== 'number') {
      state.get.current().bookmark.folder.size = bookmarkDefaultState.folder.size;
    };

    if (typeof state.get.current().bookmark.folder.opacity !== 'number') {
      state.get.current().bookmark.folder.opacity = bookmarkDefaultState.folder.opacity;
    };

    if (typeof state.get.current().bookmark.folder.blur !== 'number') {
      state.get.current().bookmark.folder.blur = bookmarkDefaultState.folder.blur;
    };

    if (typeof state.get.current().bookmark.folder.columns !== 'number') {
      state.get.current().bookmark.folder.columns = bookmarkDefaultState.folder.columns;
    };

    if (!state.get.current().bookmark.folder.color) {
      state.get.current().bookmark.folder.color = JSON.parse(JSON.stringify(defaultFolderColor));
    };

    if (!state.get.current().bookmark.folder.color.by) {
      state.get.current().bookmark.folder.color.by = defaultFolderColor.by;
    };

    if (!['theme', 'custom'].includes(state.get.current().bookmark.folder.color.by)) {
      state.get.current().bookmark.folder.color.by = defaultFolderColor.by;
    };

    if (!state.get.current().bookmark.folder.color.hsl) {
      state.get.current().bookmark.folder.color.hsl = JSON.parse(JSON.stringify(defaultFolderColor.hsl));
    };

    if (!state.get.current().bookmark.folder.color.rgb) {
      state.get.current().bookmark.folder.color.rgb = JSON.parse(JSON.stringify(defaultFolderColor.rgb));
    };

    if (typeof state.get.current().bookmark.folder.color.hsl.h !== 'number') {
      state.get.current().bookmark.folder.color.hsl.h = defaultFolderColor.hsl.h;
    };

    if (typeof state.get.current().bookmark.folder.color.hsl.s !== 'number') {
      state.get.current().bookmark.folder.color.hsl.s = defaultFolderColor.hsl.s;
    };

    if (typeof state.get.current().bookmark.folder.color.hsl.l !== 'number') {
      state.get.current().bookmark.folder.color.hsl.l = defaultFolderColor.hsl.l;
    };

    if (typeof state.get.current().bookmark.folder.color.rgb.r !== 'number') {
      state.get.current().bookmark.folder.color.rgb.r = defaultFolderColor.rgb.r;
    };

    if (typeof state.get.current().bookmark.folder.color.rgb.g !== 'number') {
      state.get.current().bookmark.folder.color.rgb.g = defaultFolderColor.rgb.g;
    };

    if (typeof state.get.current().bookmark.folder.color.rgb.b !== 'number') {
      state.get.current().bookmark.folder.color.rgb.b = defaultFolderColor.rgb.b;
    };
  }
};

bookmark.item = {
  list: (position = {}) => {
    const normalizedPosition = bookmark.position.normalize(position);
    const groupItem = bookmark.all[normalizedPosition.group];

    if (!groupItem) {
      return [];
    };

    if (!Array.isArray(groupItem.items)) {
      groupItem.items = [];
    };

    if (!(normalizedPosition.folder || normalizedPosition.folder === 0)) {
      return groupItem.items;
    };

    const folderItem = groupItem.items[normalizedPosition.folder];

    if (!bookmark.folder.is(folderItem)) {
      return groupItem.items;
    };

    if (!Array.isArray(folderItem.items)) {
      folderItem.items = [];
    };

    return folderItem.items;
  },
  maxIndex: (position = {}) => {
    const list = bookmark.item.list(position);

    return (list.length > 0) ? list.length - 1 : 0;
  },
  prepareLink: (bookmarkData) => {
    bookmark.normalize.link(bookmarkData.link);

    if ((bookmarkData.position.destination.folder || bookmarkData.position.destination.folder === 0) && bookmark.folder.is(bookmarkData.link)) {
      bookmarkData.link.type = 'bookmark';
      bookmarkData.link.url = bookmarkData.link.url || '';
      bookmarkData.link.items = [];
    };
  },
  adjustDestination: (origin = {}, destination = {}) => {
    const normalizedOrigin = bookmark.position.normalize(origin);
    const normalizedDestination = bookmark.position.clone(destination);

    if (
      normalizedOrigin.group === normalizedDestination.group &&
      normalizedOrigin.folder === null &&
      (normalizedDestination.folder || normalizedDestination.folder === 0) &&
      normalizedOrigin.item < normalizedDestination.folder
    ) {
      normalizedDestination.folder--;
    };

    return normalizedDestination;
  },
  mod: {
    add: (bookmarkData) => {
      bookmark.item.prepareLink(bookmarkData);

      bookmark.item.list(bookmarkData.position.destination).splice(bookmarkData.position.destination.item, 0, bookmarkData.link);

    },
    edit: (bookmarkData) => {
      bookmark.item.prepareLink(bookmarkData);

      const destinationPosition = bookmark.item.adjustDestination(bookmarkData.position.origin, bookmarkData.position.destination);

      bookmark.item.list(bookmarkData.position.origin).splice(bookmarkData.position.origin.item, 1);

      bookmark.item.list(destinationPosition).splice(destinationPosition.item, 0, bookmarkData.link);

    },
    move: (bookmarkData) => {
      const destinationPosition = bookmark.item.adjustDestination(bookmarkData.position.origin, bookmarkData.position.destination);

      bookmarkData.link = bookmark.item.list(bookmarkData.position.origin).splice(bookmarkData.position.origin.item, 1)[0];

      bookmark.item.list(destinationPosition).splice(destinationPosition.item, 0, bookmarkData.link);

    },
    remove: (bookmarkData) => {
      bookmark.item.list(bookmarkData.position.origin).splice(bookmarkData.position.origin.item, 1);

    },
    propagate: (bookmarkData) => {

      if (bookmarkData.propagate.display || bookmarkData.propagate.layout || bookmarkData.propagate.theme) {

        bookmark.each.link((item) => {
          if (bookmarkData.propagate.display) {
            item.display.visual.show = bookmarkData.link.display.visual.show;
            item.display.name.show = bookmarkData.link.display.name.show;
          };

          if (bookmarkData.propagate.layout) {
            item.display.visual.size = bookmarkData.link.display.visual.size;
            item.display.name.size = bookmarkData.link.display.name.size;
            item.display.gutter = bookmarkData.link.display.gutter;
            item.display.rotate = bookmarkData.link.display.rotate;
            item.display.translate = bookmarkData.link.display.translate;
            item.display.alignment = bookmarkData.link.display.alignment;
            item.display.direction = bookmarkData.link.display.direction;
            item.display.order = bookmarkData.link.display.order;
          };

          if (bookmarkData.propagate.theme) {
            item.accent = bookmarkData.link.accent;
            item.color = bookmarkData.link.color;
            item.border = bookmarkData.link.border;
            item.display.visual.shadow = bookmarkData.link.display.visual.shadow;
          };

        });

      };

    },
    applyVar: (path, value) => {

      bookmark.each.link((item) => {
        set({ object: item, path: path, value: value });
      });

    },
    sort: {
      letter: () => {

        bookmark.all.forEach((item, i) => {
          item.items = sortArrayOfObject(item.items, 'display.visual.letter.text');
        });

      },
      icon: () => {

        bookmark.all.forEach((item, i) => {
          item.items = sortArrayOfObject(item.items, 'display.visual.icon.name');
        });

      },
      name: () => {

        bookmark.all.forEach((item, i) => {
          item.items = sortArrayOfObject(item.items, 'display.name.text');
        });

      }
    }
  },
  render: (groupIndex) => {

    const addBookmarkToGroup = (bookmarkData, groupIndex, bookmarkIndex) => {

      const currentBookmarkData = new StagedBookmark(bookmarkData);

      currentBookmarkData.position.origin.group = groupIndex;

      currentBookmarkData.position.origin.folder = null;

      currentBookmarkData.position.origin.item = bookmarkIndex;

      currentBookmarkData.position.destination.group = groupIndex;

      currentBookmarkData.position.destination.folder = null;

      currentBookmarkData.position.destination.item = bookmarkIndex;

      const bookmarkTile = new BookmarkTile({ bookmarkData: currentBookmarkData });

      bookmarkTile.tile().groupIndex = groupIndex;

      bookmarkTile.tile().index = bookmarkIndex;

      group.area.current[groupIndex].element.body.appendChild(bookmarkTile.tile());

      bookmark.tile.current.push(bookmarkTile);

    };

    const addEmptyGroup = (groupIndex) => {

      const emptyGroupItem = new GroupEmpty({ groupIndex: groupIndex });

      group.area.current[groupIndex].element.body.appendChild(emptyGroupItem.empty());

    };

    if (state.get.current().search) {

      // searching

      if (header.element.search.resultCount().total > 0) {

        bookmark.all.forEach((item, i) => {

          const groupIndex = i;

          if (header.element.search.resultCount().group[groupIndex].searchMatch > 0) {

            item.items.forEach((item, i) => {

              const bookmarkIndex = i;

              if (item.searchMatch) {

                addBookmarkToGroup(item, groupIndex, bookmarkIndex);

              };

            });

          };

        });

      };


    } else {

      // not searching

      bookmark.all.forEach((item, i) => {

        const groupIndex = i;

        if (item.items.length > 0) {

          item.items.forEach((item, i) => {

            const bookmarkIndex = i;

            addBookmarkToGroup(item, groupIndex, bookmarkIndex);

          });

        } else {

          addEmptyGroup(groupIndex);

        };

      });

    };

  },
  clear: () => {

    if (bookmark.folder.current) {
      bookmark.folder.current.close();
    };

    bookmark.tile.current = [];

  }
};

bookmark.edit = {
  open: () => {

    state.get.current().bookmark.edit = true;

    bookmark.edit.render();

  },
  close: () => {

    state.get.current().bookmark.edit = false;

    bookmark.edit.render();

  },
  toggle: () => {

    if (state.get.current().bookmark.edit) {
      bookmark.edit.close();
    } else {
      bookmark.edit.open();
    };

  },
  render: () => {

    applyCSSState('bookmark.edit');

    if (bookmark.tile.current.length > 0) {

      bookmark.tile.current.forEach((item, i) => {

        if (state.get.current().bookmark.edit) {
          item.control.enable();
        } else {
          item.control.disable();
        };

      });

    };

    if (bookmark.folder.current && bookmark.folder.current.refresh) {
      bookmark.folder.current.refresh();
    };

    if (!state.get.current().bookmark.edit) {
      bookmark.drag.end();
    };

  }
};

bookmark.direction = {
  mod: {
    vertical: () => {

      bookmark.all.forEach((item, i) => {
        item.items.forEach((item, i) => {

          item.display.direction = 'vertical';

        });
      });

    },
    horizontal: () => {

      bookmark.all.forEach((item, i) => {
        item.items.forEach((item, i) => {

          item.display.direction = 'horizontal';

        });
      });

    }
  }
};

bookmark.add = {
  mod: {
    open: () => { state.get.current().bookmark.add = true; },
    close: () => { state.get.current().bookmark.add = false; }
  },
  render: ({
    groupIndex = false,
    type = 'bookmark'
  } = {}) => {

    const newBookmarkData = new StagedBookmark();

    newBookmarkData.type.new = true;

    if (type === 'folder') {
      newBookmarkData.link = bookmark.factory.folder();
    };

    newBookmarkData.position.destination.item = (bookmark.all.length > 0) ? bookmark.all[0].items.length : 0;

    if (groupIndex || groupIndex === 0) {
      newBookmarkData.position.destination.group = groupIndex;

      newBookmarkData.position.destination.item = bookmark.all[groupIndex].items.length;
    };

    if (!bookmark.all.length > 0) {
      newBookmarkData.group.destination = 'new';
    };

    const bookmarkForm = new BookmarkForm({ bookmarkData: newBookmarkData });

    const addModal = new Modal({
      heading: type === 'folder' ? 'Add a new Folder' : 'Add a new Bookmark',
      content: bookmarkForm.form(),
      successText: 'Add',
      width: (state.get.current().bookmark.style === 'block') ? 60 : 70,
      maxHeight: true,
      openAction: () => {

        bookmark.add.mod.open();

        data.save();

      },
      closeAction: () => {

        bookmark.add.mod.close();

        data.save();

      },
      successAction: () => {

        switch (newBookmarkData.group.destination) {
          case 'new':

            const newGroupData = new StagedGroup();

            newGroupData.group.name.text = newBookmarkData.group.name;

            newGroupData.newGroup();

            group.item.mod.add(newGroupData);

            newBookmarkData.position.destination.group = bookmark.all.length - 1;

            layout.area.assemble();

            break;

        };

        newBookmarkData.link.timestamp = new Date().getTime();

        bookmark.normalize.link(newBookmarkData.link);

        bookmark.item.mod.add(newBookmarkData);

        bookmark.item.mod.propagate(newBookmarkData);

        bookmark.add.mod.close();

        groupAndBookmark.render();

        data.save();

      },
      dismissAction: () => {

        bookmark.add.mod.close();

        data.save();

      }
    });

    addModal.open();

    bookmarkForm.tab.update();

  }
};

bookmark.sort = {
  sortable: [],
  destroy: () => {
    if (bookmark.sort.sortable.length > 0) {
      bookmark.sort.sortable.forEach((item, i) => {
        if (item && item.destroy) {
          item.destroy();
        };
      });
    };

    bookmark.sort.sortable = [];
  },
  container: (element, position = {}, options = {}) => {
    element.bookmarkPosition = {
      group: position.group,
      folder: (position.folder || position.folder === 0) ? position.folder : null
    };
    element.bookmarkDropAppend = options.appendOnDrop || false;

    const sortable = Sortable.create(element, {
      handle: '.bookmark-control-sort',
      group: 'bookmark-sort',
      ghostClass: 'bookmark-sort-placeholder',
      emptyInsertThreshold: 32,
      animation: 500,
      easing: 'cubic-bezier(0.8, 0.8, 0.4, 1.4)',
      filter: '.group-empty',
      onStart: () => {
        bookmark.drag.start();
      },
      onMove: (event) => {
        const destinationPosition = event.to.bookmarkPosition || {};
        const draggedBookmarkData = event.dragged.bookmarkData;

        if (!draggedBookmarkData) {
          return true;
        };

        if ((destinationPosition.folder || destinationPosition.folder === 0) && bookmark.folder.is(draggedBookmarkData.link)) {
          return false;
        };
      },
      onEnd: (event) => {
        bookmark.drag.end();

        const originPosition = event.from.bookmarkPosition || {};
        const destinationPosition = event.to.bookmarkPosition || {};
        const newBookmarkData = new StagedBookmark();

        newBookmarkData.position.origin = bookmark.position.normalize({
          group: originPosition.group,
          folder: originPosition.folder,
          item: event.oldIndex
        });

        newBookmarkData.position.destination = bookmark.position.normalize({
          group: destinationPosition.group,
          folder: destinationPosition.folder,
          item: event.newIndex
        });

        if (event.to.bookmarkDropAppend && (newBookmarkData.position.destination.folder || newBookmarkData.position.destination.folder === 0)) {
          newBookmarkData.position.destination.item = bookmark.item.list(newBookmarkData.position.destination).length;
        };

        newBookmarkData.type.existing = true;

        if (newBookmarkData.position.destination.folder || newBookmarkData.position.destination.folder === 0) {
          bookmark.folder.remember({
            group: newBookmarkData.position.destination.group,
            folder: newBookmarkData.position.destination.folder
          });
        } else if (newBookmarkData.position.origin.folder || newBookmarkData.position.origin.folder === 0) {
          bookmark.folder.remember({
            group: newBookmarkData.position.origin.group,
            folder: newBookmarkData.position.origin.folder
          });
        };

        bookmark.item.mod.move(newBookmarkData);

        groupAndBookmark.render();

        data.save();

      }
    });

    bookmark.sort.sortable.push(sortable);
  },
  bind: () => {
    bookmark.sort.destroy();

    group.area.current.forEach((item, i) => {
      bookmark.sort.container(item.element.body, {
        group: i,
        folder: null
      });

    });

    bookmark.tile.current.forEach((item, i) => {
      if (bookmark.folder.is(item.data.link) && item.element.folder && item.element.folder.drop) {
        bookmark.sort.container(item.element.folder.drop, {
          group: item.data.position.origin.group,
          folder: item.data.position.origin.item
        }, {
          appendOnDrop: true
        });
      };
    });

  }
};

bookmark.count = () => {

  let count = 0;

  bookmark.each.link(() => { count++; });

  return count;

};

bookmark.restore = (dataToRestore) => {

  bookmark.all = dataToRestore.bookmark;

  bookmark.normalize.all();

  console.log('bookmarks restored');

};

bookmark.append = (dataToAppend) => {

  dataToAppend.bookmark.forEach((item, i) => {

    bookmark.all.push(item);

  });

  bookmark.normalize.all();

  console.log('bookmarks appended');

};

bookmark.reset = () => {

  bookmark.all.forEach((item, i) => {

    const groupIndex = i;

    item.items.forEach((item, i) => {

      const newBookmarkData = new StagedBookmark();

      newBookmarkData.link.timestamp = item.timestamp;

      newBookmarkData.link.type = item.type || 'bookmark';

      newBookmarkData.link.folder = item.folder || JSON.parse(JSON.stringify(bookmarkDefault.folder));

      newBookmarkData.link.items = Array.isArray(item.items) ? JSON.parse(JSON.stringify(item.items)) : [];

      newBookmarkData.link.url = item.url;

      newBookmarkData.link.display.name.text = item.display.name.text;

      newBookmarkData.link.display.visual.type = item.display.visual.type;

      newBookmarkData.link.display.visual.animation = (typeof item.display.visual.animation === 'boolean') ? item.display.visual.animation : bookmarkDefault.display.visual.animation;

      newBookmarkData.link.display.visual.letter.text = item.display.visual.letter.text;

      newBookmarkData.link.display.visual.icon = item.display.visual.icon;

      newBookmarkData.link.display.visual.image.url = item.display.visual.image.url;

      newBookmarkData.link.display.visual.svg = item.display.visual.svg || JSON.parse(JSON.stringify(bookmarkDefault.display.visual.svg));

      newBookmarkData.link.display.visual.lottie = item.display.visual.lottie || JSON.parse(JSON.stringify(bookmarkDefault.display.visual.lottie));

      newBookmarkData.position.origin.group = groupIndex;

      newBookmarkData.position.origin.folder = null;

      newBookmarkData.position.origin.item = i;

      newBookmarkData.position.destination.group = groupIndex;

      newBookmarkData.position.destination.folder = null;

      newBookmarkData.position.destination.item = i;

      bookmark.normalize.link(newBookmarkData.link);

      bookmark.item.mod.edit(newBookmarkData)

    });

  });

};

bookmark.init = () => {
  bookmark.state.normalize();
  bookmark.normalize.all();
  applyCSSVar([
    'bookmark.size',
    'bookmark.folder.size',
    'bookmark.folder.radius',
    'bookmark.folder.opacity',
    'bookmark.folder.blur',
    'bookmark.folder.color.rgb.r',
    'bookmark.folder.color.rgb.g',
    'bookmark.folder.color.rgb.b',
    'bookmark.folder.color.hsl.h',
    'bookmark.folder.color.hsl.s',
    'bookmark.folder.color.hsl.l'
  ]);
  applyCSSClass([
    'bookmark.item.justify',
    'bookmark.orientation',
    'bookmark.style',
    'bookmark.folder.color.by'
  ]);
  applyCSSState([
    'bookmark.show',
    'bookmark.hoverScale.show',
    'bookmark.shadow.show',
    'bookmark.line.show',
    'bookmark.url.show'
  ]);
  bookmark.area.render();
  bookmark.add.mod.close();
  bookmark.edit.render();
};

export { bookmark };
