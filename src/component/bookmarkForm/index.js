import { bookmark } from '../bookmark';
import { bookmarkDefault } from '../bookmarkDefault';
import { bookmarkMinMax } from '../bookmarkMinMax';

import * as form from '../form';

import { Button } from '../button';
import { Suggest } from '../suggest';
import { Collapse } from '../collapse';
import { Tab } from '../tab';
import { BookmarkPreview } from '../bookmarkPreview';
import { Alert } from '../alert';

import { Control_helperText } from '../control/helperText';
import { Control_inputButton } from '../control/inputButton';
import { Control_groupText } from '../control/groupText';
import { Control_radio } from '../control/radio';
import { Control_radioGrid } from '../control/radioGrid';
import { Control_checkbox } from '../control/checkbox';
import { Control_slider } from '../control/slider';
import { Control_sliderSlim } from '../control/sliderSlim';
import { Control_colorMixer } from '../control/colorMixer';
import { Control_color } from '../control/color';
import { Control_text } from '../control/text';
import { Control_select } from '../control/select';

import { node } from '../../utility/node';
import { complexNode } from '../../utility/complexNode';
import { isValidString } from '../../utility/isValidString';
import { trimString } from '../../utility/trimString';
import { clearChildNode } from '../../utility/clearChildNode';
import { ordinalNumber } from '../../utility/ordinalNumber';
import { randomString } from '../../utility/randomString';
import { randomNumber } from '../../utility/randomNumber';
import { isLottieJson } from '../../utility/isLottieJson';
import { sanitizeLottieJson } from '../../utility/sanitizeLottieJson';
import { prepareSvgDataUrl } from '../../utility/prepareSvgDataUrl';

import './index.css';

export const BookmarkForm = function({
  bookmarkData = false
} = {}) {

  this.element = {
    form: node('form|class:bookmark-form'),
    main: node('div|class:bookmark-form-main'),
    aside: node('div|class:bookmark-form-aside')
  };

  this.folderItemDefault = () => {
    const link = JSON.parse(JSON.stringify(bookmarkDefault));

    link.type = 'bookmark';
    link.display.name.text = 'New bookmark';
    link.display.visual.letter.text = 'NB';

    return link;
  };

  this.ensureType = () => {
    if (!bookmarkData.link.type) {
      bookmarkData.link.type = 'bookmark';
    };

    if (!bookmarkData.link.display) {
      bookmarkData.link.display = JSON.parse(JSON.stringify(bookmarkDefault.display));
    };

    if (!bookmarkData.link.display.visual) {
      bookmarkData.link.display.visual = JSON.parse(JSON.stringify(bookmarkDefault.display.visual));
    };

    if (typeof bookmarkData.link.display.visual.animation !== 'boolean') {
      bookmarkData.link.display.visual.animation = bookmarkDefault.display.visual.animation;
    };

    if (!bookmarkData.link.display.visual.lottie) {
      bookmarkData.link.display.visual.lottie = JSON.parse(JSON.stringify(bookmarkDefault.display.visual.lottie));
    };

    if (!bookmarkData.link.display.visual.svg) {
      bookmarkData.link.display.visual.svg = JSON.parse(JSON.stringify(bookmarkDefault.display.visual.svg));
    };

    if (typeof bookmarkData.link.display.visual.svg.data !== 'string') {
      bookmarkData.link.display.visual.svg.data = bookmarkDefault.display.visual.svg.data;
    };

    if (typeof bookmarkData.link.display.visual.svg.file !== 'string') {
      bookmarkData.link.display.visual.svg.file = bookmarkDefault.display.visual.svg.file;
    };

    if (!('data' in bookmarkData.link.display.visual.lottie)) {
      bookmarkData.link.display.visual.lottie.data = bookmarkDefault.display.visual.lottie.data;
    };

    if (typeof bookmarkData.link.display.visual.lottie.file !== 'string') {
      bookmarkData.link.display.visual.lottie.file = bookmarkDefault.display.visual.lottie.file;
    };

    if (!bookmarkData.link.folder) {
      bookmarkData.link.folder = JSON.parse(JSON.stringify(bookmarkDefault.folder));
    };

    if (!Array.isArray(bookmarkData.link.items)) {
      bookmarkData.link.items = [];
    };

    bookmarkData.link.items.forEach((item, i) => {
      bookmark.normalize.link(item);
    });
  };

  this.ensureType();

  this.selectOption = {};

  this.selectOption.group = () => {

    const option = [];

    if (bookmark.all.length > 0) {

      bookmark.all.forEach((item, i) => {

        option.push(isValidString(item.name.text) ? item.name.text : ordinalNumber(i + 1) + ' unnamed group');

      });

    };

    return option;

  };

  this.selectOption.item = () => {

    const option = [];
    const destinationList = bookmark.item.list(bookmarkData.position.destination);

    if (destinationList.length > 0) {

      let count = destinationList.length;

      if (bookmarkData.type.new || !bookmark.position.sameList(bookmarkData.position.origin, bookmarkData.position.destination)) {
        count++;
      };

      for (var i = 1; i <= count; i++) {

        option.push(ordinalNumber(i));

      };

    } else {

      option.push(ordinalNumber(1));

    };

    return option;

  };

  this.control = {};

  this.control.bookmark = {
    type: new Control_radio({
      object: bookmarkData.link,
      radioGroup: [
        { id: 'bookmark-type-bookmark', labelText: 'Bookmark', description: 'Open one URL from this tile.', value: 'bookmark' },
        { id: 'bookmark-type-folder', labelText: 'Folder', description: 'Open a small fan of bookmarks from this tile.', value: 'folder' }
      ],
      groupName: 'bookmark-type',
      path: 'type',
      action: () => {
        this.ensureType();
        this.disable();
        this.folder.render();
        this.preview.update.assemble(bookmarkData);
      }
    }),
    url: new Control_text({
      object: bookmarkData.link,
      path: 'url',
      id: 'url',
      value: bookmarkData.link.url,
      placeholder: 'https://www.example.com/',
      labelText: 'URL',
      action: () => {
        this.preview.update.assemble(bookmarkData);
      }
    }),
    folder: {
      direction: new Control_radio({
        object: bookmarkData.link,
        radioGroup: [
          { id: 'folder-direction-auto', labelText: 'Automatic', description: 'Choose the best direction based on available space.', value: 'auto' },
          { id: 'folder-direction-up', labelText: 'Fan up', description: 'Prefer showing bookmarks above this folder.', value: 'up' },
          { id: 'folder-direction-down', labelText: 'Fan down', description: 'Prefer showing bookmarks below this folder.', value: 'down' },
          { id: 'folder-direction-right', labelText: 'Fan right', description: 'Prefer showing bookmarks beside this folder.', value: 'right' },
          { id: 'folder-direction-left', labelText: 'Fan left', description: 'Prefer showing bookmarks before this folder.', value: 'left' }
        ],
        label: 'Folder direction',
        groupName: 'folder-direction',
        path: 'folder.direction',
        action: () => {
          this.preview.update.assemble(bookmarkData);
        }
      })
    },
    display: {
      alignment: new Control_radioGrid({
        object: bookmarkData.link,
        radioGroup: [
          { id: 'toolbar-position-top-left', labelText: 'Top Left', value: 'top-left', position: 1 },
          { id: 'toolbar-position-top-center', labelText: 'Top Center', value: 'top-center', position: 2 },
          { id: 'toolbar-position-top-right', labelText: 'Top Right', value: 'top-right', position: 3 },
          { id: 'toolbar-position-center-left', labelText: 'Center Left', value: 'center-left', position: 4 },
          { id: 'toolbar-position-center-center', labelText: 'Center Center', value: 'center-center', position: 5 },
          { id: 'toolbar-position-center-right', labelText: 'Center Right', value: 'center-right', position: 6 },
          { id: 'toolbar-position-bottom-left', labelText: 'Bottom Left', value: 'bottom-left', position: 7 },
          { id: 'toolbar-position-bottom-center', labelText: 'Bottom Center', value: 'bottom-center', position: 8 },
          { id: 'toolbar-position-bottom-right', labelText: 'Bottom Right', value: 'bottom-right', position: 9 }
        ],
        label: 'Visual Element and Name alignment',
        groupName: 'display-alignment',
        path: 'display.alignment',
        gridSize: '3x3',
        action: () => {
          this.preview.update.assemble(bookmarkData);
        }
      }),
      direction: new Control_radio({
        object: bookmarkData.link,
        radioGroup: [
          { id: 'display-direction-vertical', labelText: 'Vertical', description: 'Stack the Visual Element and Name one above the other.', value: 'vertical' },
          { id: 'display-direction-horizontal', labelText: 'Horizontal', description: 'Arrange the Visual Element and Name side by side.', value: 'horizontal' }
        ],
        groupName: 'display-direction',
        path: 'display.direction',
        action: () => {
          this.disable();
          this.preview.update.style(bookmarkData);
        }
      }),
      order: new Control_radio({
        object: bookmarkData.link,
        radioGroup: [
          { id: 'display-order-visual-name', labelText: 'Visual element then name', description: 'Place the Visual Element before the Name.', value: 'visual-name' },
          { id: 'display-order-name-visual', labelText: 'Name then visual element', description: 'Place the Name before the Visual Element.', value: 'name-visual' }
        ],
        groupName: 'display-order',
        path: 'display.order',
        action: () => {
          this.disable();
          this.preview.update.style(bookmarkData);
        }
      }),
      rotate: new Control_sliderSlim({
        object: bookmarkData.link,
        path: 'display.rotate',
        id: 'display-rotate',
        labelText: 'Rotate',
        value: bookmarkData.link.display.rotate,
        defaultValue: bookmarkDefault.display.rotate,
        min: bookmarkMinMax.display.rotate.min,
        max: bookmarkMinMax.display.rotate.max,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      }),
      translate: {
        label: form.label({
          text: 'Adjust Visual Element position',
          noPadding: true
        }),
        x: new Control_sliderSlim({
          object: bookmarkData.link,
          path: 'display.translate.x',
          id: 'display-translate-x',
          labelText: 'Horizontal',
          value: bookmarkData.link.display.translate.x,
          defaultValue: bookmarkDefault.display.translate.x,
          min: bookmarkMinMax.display.translate.x.min,
          max: bookmarkMinMax.display.translate.x.max,
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        }),
        y: new Control_sliderSlim({
          object: bookmarkData.link,
          path: 'display.translate.y',
          id: 'display-translate-y',
          labelText: 'Vertical',
          value: bookmarkData.link.display.translate.y,
          defaultValue: bookmarkDefault.display.translate.y,
          min: bookmarkMinMax.display.translate.y.min,
          max: bookmarkMinMax.display.translate.y.max,
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        })
      },
      gutter: new Control_sliderSlim({
        object: bookmarkData.link,
        path: 'display.gutter',
        id: 'display-gutter',
        labelText: 'Gutter',
        value: bookmarkData.link.display.gutter,
        defaultValue: bookmarkDefault.display.gutter,
        min: bookmarkMinMax.display.gutter.min,
        max: bookmarkMinMax.display.gutter.max,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      }),
      visual: {
        show: new Control_checkbox({
          object: bookmarkData.link,
          path: 'display.visual.show',
          id: 'display-visual-show',
          labelText: 'Show Visual Element',
          description: 'Display Letters, Icon, Image, SVG or a Lottie animation on this Bookmark hexagon.',
          action: () => {
            this.disable();
            this.collapse.display.visual.update();
            this.preview.update.assemble(bookmarkData);
          }
        }),
        animation: new Control_checkbox({
          object: bookmarkData.link,
          path: 'display.visual.animation',
          id: 'display-visual-animation',
          labelText: 'Animation',
          description: 'Play a short hover bounce for non-Lottie visual elements.',
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        }),
        type: new Control_radio({
          object: bookmarkData.link,
        radioGroup: [
          { id: 'display-visual-type-letter', labelText: 'Letter', value: 'letter' },
          { id: 'display-visual-type-icon', labelText: 'Icon', value: 'icon' },
          { id: 'display-visual-type-image', labelText: 'Image', value: 'image' },
          { id: 'display-visual-type-svg', labelText: 'SVG', value: 'svg' },
          { id: 'display-visual-type-lottie', labelText: 'Lottie', value: 'lottie' }
        ],
          groupName: 'display-visual-type',
          path: 'display.visual.type',
          action: () => {
            this.disable();
            this.preview.update.assemble(bookmarkData);
          }
        }),
        size: new Control_sliderSlim({
          object: bookmarkData.link,
          path: 'display.visual.size',
          id: 'display-visual-size',
          labelText: 'Visual size',
          value: bookmarkData.link.display.visual.size,
          defaultValue: bookmarkDefault.display.visual.size,
          min: bookmarkMinMax.display.visual.size.min,
          max: bookmarkMinMax.display.visual.size.max,
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        }),
        letter: {
          text: new Control_text({
            object: bookmarkData.link,
            path: 'display.visual.letter.text',
            id: 'display-visual-letter-text',
            value: bookmarkData.link.display.visual.letter.text,
            placeholder: 'E',
            labelText: 'Bookmark letter',
            srOnly: true,
            action: () => {
              this.preview.update.assemble(bookmarkData);
            }
          })
        },
        icon: {
          text: new Control_text({
            object: bookmarkData.link,
            path: 'display.visual.icon.label',
            id: 'display-visual-icon-label',
            value: bookmarkData.link.display.visual.icon.label,
            placeholder: 'FontAwesome Brands or Icons',
            labelText: 'Bookmark icon',
            srOnly: true,
            action: () => {
              this.preview.update.assemble(bookmarkData);
            }
          }),
          preview: new Control_groupText({
            classList: ['bookmark-form-text-icon', 'form-group-item-small']
          }),
          remove: new Button({
            text: 'Remove icon',
            srOnly: true,
            style: ['line'],
            iconName: 'cross',
            classList: ['form-group-item-small'],
            func: () => {
              bookmarkData.link.display.visual.icon.label = '';
              bookmarkData.link.display.visual.icon.prefix = '';
              bookmarkData.link.display.visual.icon.name = '';
              this.update();
              this.preview.update.assemble(bookmarkData);
            }
          })
        },
        image: {
          url: new Control_text({
            object: bookmarkData.link,
            path: 'display.visual.image.url',
            id: 'display-visual-image-url',
            value: bookmarkData.link.display.visual.image.url,
            placeholder: 'https://www.example.com/image.jpg',
            labelText: 'Bookmark image',
            srOnly: true,
            action: () => {
              this.preview.update.assemble(bookmarkData);
            }
          })
        },
        svg: {
          upload: new Control_inputButton({
            id: 'display-visual-svg-upload',
            type: 'file',
            inputHide: true,
            labelText: 'Upload SVG',
            inputButtonStyle: ['ring'],
            action: () => {
              this.svgVisual.import({
                fileList: this.control.bookmark.display.visual.svg.upload.input.files,
                input: this.control.bookmark.display.visual.svg.upload.input
              });
            }
          }),
          status: new Control_groupText({
            text: 'No SVG uploaded',
            classList: ['bookmark-form-upload-status']
          }),
          remove: new Button({
            text: 'Remove SVG',
            style: ['line'],
            iconName: 'cross',
            func: () => {
              this.svgVisual.clear();
            }
          })
        },
        lottie: {
          upload: new Control_inputButton({
            id: 'display-visual-lottie-upload',
            type: 'file',
            inputHide: true,
            labelText: 'Upload Lottie JSON',
            inputButtonStyle: ['ring'],
            action: () => {
              this.lottieVisual.import({
                fileList: this.control.bookmark.display.visual.lottie.upload.input.files,
                input: this.control.bookmark.display.visual.lottie.upload.input
              });
            }
          }),
          status: new Control_groupText({
            text: 'No Lottie JSON uploaded',
            classList: ['bookmark-form-upload-status']
          }),
          remove: new Button({
            text: 'Remove Lottie JSON',
            style: ['line'],
            iconName: 'cross',
            func: () => {
              this.lottieVisual.clear();
            }
          })
        },
        shadow: {
          size: new Control_sliderSlim({
            object: bookmarkData.link,
            path: 'display.visual.shadow.size',
            id: 'display-visual-shadow-size',
            labelText: 'Visual shadow',
            value: bookmarkData.link.display.visual.shadow.size,
            defaultValue: bookmarkDefault.display.visual.shadow.size,
            min: bookmarkMinMax.display.visual.shadow.size.min,
            max: bookmarkMinMax.display.visual.shadow.size.max,
            action: () => {
              this.preview.update.style(bookmarkData);
            }
          })
        }
      },
      name: {
        show: new Control_checkbox({
          object: bookmarkData.link,
          path: 'display.name.show',
          id: 'display-name-show',
          labelText: 'Show Name',
          action: () => {
            this.disable();
            this.collapse.display.name.update();
            this.preview.update.assemble(bookmarkData);
          }
        }),
        text: new Control_text({
          object: bookmarkData.link,
          path: 'display.name.text',
          id: 'display-name-text',
          value: bookmarkData.link.display.name.text,
          placeholder: 'Example',
          labelText: 'Bookmark name',
          srOnly: true,
          action: () => {
            this.preview.update.assemble(bookmarkData);
          }
        }),
        size: new Control_sliderSlim({
          object: bookmarkData.link,
          path: 'display.name.size',
          id: 'display-name-size',
          labelText: 'Name size',
          value: bookmarkData.link.display.name.size,
          defaultValue: bookmarkDefault.display.name.size,
          min: bookmarkMinMax.display.name.size.min,
          max: bookmarkMinMax.display.name.size.max,
          action: () => {
            this.preview.update.style(bookmarkData);
          }
        })
      }
    },
    accent: {
      by: new Control_radio({
        object: bookmarkData.link,
        radioGroup: [
          { id: 'accent-by-theme', labelText: 'Theme Accent', description: 'Use the Accent defined by the Theme.', value: 'theme' },
          { id: 'accent-by-custom', labelText: 'Custom Accent', description: 'Override the Theme Accent.', value: 'custom' }
        ],
        groupName: 'accent-by',
        path: 'accent.by',
        action: () => {
          this.collapse.accent.update();
          this.disable();
          this.preview.update.assemble(bookmarkData);
        }
      }),
      color: new Control_colorMixer({
        object: bookmarkData.link,
        path: 'accent',
        id: 'accent',
        labelText: 'Accent',
        srOnly: true,
        defaultValue: bookmarkDefault.accent.rgb,
        minMaxObject: bookmarkMinMax,
        randomColor: true,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      })
    },
    color: {
      by: new Control_radio({
        object: bookmarkData.link,
        radioGroup: [
          { id: 'color-by-theme', labelText: 'Theme colour', description: 'Use the Colour defined by the Theme.', value: 'theme' },
          { id: 'color-by-custom', labelText: 'Custom colour', description: 'Override the Theme colour.', value: 'custom' }
        ],
        groupName: 'color-by',
        path: 'color.by',
        action: () => {
          this.collapse.color.update();
          this.disable();
          this.preview.update.assemble(bookmarkData);
        }
      }),
      color: new Control_colorMixer({
        object: bookmarkData.link,
        path: 'color',
        id: 'color',
        labelText: 'Colour',
        srOnly: true,
        defaultValue: bookmarkDefault.color.rgb,
        minMaxObject: bookmarkMinMax,
        randomColor: true,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      }),
      opacity: new Control_sliderSlim({
        object: bookmarkData.link,
        path: 'color.opacity',
        id: 'color-opacity',
        labelText: 'Opacity',
        value: bookmarkData.link.color.opacity,
        defaultValue: bookmarkDefault.color.opacity,
        min: bookmarkMinMax.color.opacity.min,
        max: bookmarkMinMax.color.opacity.max,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      })
    },
    background: {
      show: new Control_checkbox({
        object: bookmarkData.link,
        path: 'background.show',
        id: 'background-show',
        labelText: 'Show background',
        description: 'Display an Image or video Background on this Bookmark tile.',
        action: () => {
          this.collapse.background.update();
          this.disable();
          this.preview.update.assemble(bookmarkData);
        }
      }),
      type: new Control_radio({
        object: bookmarkData.link,
        radioGroup: [
          { id: 'background-type-image', labelText: 'Image', value: 'image' },
          { id: 'background-type-video', labelText: 'Video', value: 'video' }
        ],
        groupName: 'background-type',
        path: 'background.type',
        action: () => {
          this.disable();
          this.preview.update.assemble(bookmarkData);
        }
      }),
      opacity: new Control_sliderSlim({
        object: bookmarkData.link,
        path: 'background.opacity',
        id: 'background-opacity',
        labelText: 'Opacity',
        value: bookmarkData.link.background.opacity,
        defaultValue: bookmarkDefault.background.opacity,
        min: bookmarkMinMax.background.opacity.min,
        max: bookmarkMinMax.background.opacity.max,
        action: () => {
          this.preview.update.style(bookmarkData);
        }
      }),
      image: {
        url: new Control_text({
          object: bookmarkData.link,
          path: 'background.image.url',
          id: 'background-image-url',
          value: bookmarkData.link.background.image.url,
          placeholder: 'https://www.example.com/image.jpg',
          labelText: 'Background image URL',
          srOnly: true,
          action: () => {
            this.preview.update.assemble(bookmarkData);
          }
        })
      },
      video: {
        url: new Control_text({
          object: bookmarkData.link,
          path: 'background.video.url',
          id: 'background-video-url',
          value: bookmarkData.link.background.video.url,
          placeholder: 'https://www.example.com/video.mp4',
          labelText: 'Background video URL',
          srOnly: true,
          action: () => {
            this.preview.update.assemble(bookmarkData);
          }
        })
      }
    },
    border: new Control_sliderSlim({
      object: bookmarkData.link,
      path: 'border',
      id: 'border',
      labelText: 'Border',
      value: bookmarkData.link.border,
      defaultValue: bookmarkDefault.border,
      min: bookmarkMinMax.border.min,
      max: bookmarkMinMax.border.max,
      action: () => {
        this.preview.update.style(bookmarkData);
      }
    }),
    shape: {
      wide: new Control_checkbox({
        object: bookmarkData.link,
        path: 'shape.wide',
        id: 'shape-wide',
        labelText: 'Wide tile',
        description: 'Bookmark tile to span across two columns.',
        action: () => {
          this.preview.update.assemble(bookmarkData);
        }
      }),
      tall: new Control_checkbox({
        object: bookmarkData.link,
        path: 'shape.tall',
        id: 'shape-tall',
        labelText: 'Tall tile',
        description: 'Bookmark tile to span across two columns.',
        action: () => {
          this.preview.update.assemble(bookmarkData);
        }
      })
    }
  };

  this.control.group = {
    destination: new Control_radio({
      object: bookmarkData,
      radioGroup: [
        { id: 'group-destination-existing', labelText: 'Existing Group', value: 'existing' },
        { id: 'group-destination-new', labelText: 'New Group', value: 'new' }
      ],
      groupName: 'group.destination',
      path: 'group.destination',
      action: () => {
        this.disable();
      }
    }),
    name: new Control_text({
      object: bookmarkData,
      path: 'group.name',
      id: 'group-name',
      value: bookmarkData.group.name,
      placeholder: 'Example group',
      labelText: 'URL',
      srOnly: true
    }),
    random: new Button({
      text: 'Random Group name',
      style: ['line'],
      func: () => {
        bookmarkData.group.name = randomString({ adjectivesCount: randomNumber(1, 3) });
        this.control.group.name.update();
      }
    }),
    position: {
      group: new Control_select({
        object: bookmarkData,
        path: 'position.destination.group',
        id: 'position-destination-group',
        labelText: 'Group',
        srOnly: true,
        option: (bookmark.all.length > 0) ? this.selectOption.group() : [],
        selected: bookmarkData.position.destination.group,
        action: () => {
          if (!(bookmarkData.position.origin.group === bookmarkData.position.destination.group)) {
            bookmarkData.position.destination.folder = null;
          };

          const destinationList = bookmark.item.list(bookmarkData.position.destination);

          if (bookmarkData.type.new) {
            bookmarkData.position.destination.item = destinationList.length;
          } else {

            if (bookmark.position.sameList(bookmarkData.position.origin, bookmarkData.position.destination)) {
              bookmarkData.position.destination.item = Math.max(0, destinationList.length - 1);
            } else {
              bookmarkData.position.destination.item = destinationList.length;
            };

          };

          this.control.group.position.item.updateOption(this.selectOption.item(), bookmarkData.position.destination.item);

        }
      }),
      item: new Control_select({
        object: bookmarkData,
        path: 'position.destination.item',
        id: 'position-destination-item',
        labelText: 'Position',
        option: (bookmark.all.length > 0) ? this.selectOption.item() : [],
        selected: bookmarkData.position.destination.item
      })
    }
  };

  this.control.propagate = {};

  this.control.propagate.visual = new Control_checkbox({
    object: bookmarkData.propagate,
    path: 'display',
    id: 'apply-to-all-display',
    labelText: 'Apply "Show Visual Element" and "Show Name" to other Bookmarks',
    description: [
      'The Letter, Icon, Image and Name text will not be shared.',
      'Useful for hiding the Visual Elements or Names on all Bookmarks.'
    ]
  });

  this.control.propagate.visualAlert = new Alert({
    iconName: 'propagate',
    children: [this.control.propagate.visual.wrap()]
  });

  this.control.propagate.layout = new Control_checkbox({
    object: bookmarkData.propagate,
    path: 'layout',
    id: 'apply-to-all-layout',
    labelText: 'Apply Layout to other Bookmarks',
    description: [
      'When saved, apply the above Layout to all other Bookmarks.',
      'Only the Visual and Name size, Alignment, Order, Position and Gutter will be will be applied to all.'
    ]
  });

  this.control.propagate.layoutAlert = new Alert({
    iconName: 'propagate',
    children: [this.control.propagate.layout.wrap()]
  });

  this.control.propagate.theme = new Control_checkbox({
    object: bookmarkData.propagate,
    path: 'theme',
    id: 'apply-to-all-theme',
    labelText: 'Apply Theme to other Bookmarks',
    description: [
      'When saved, apply the above Theme to all other Bookmarks.',
      'Only the Colour, Accent, Opacity, Border and Visual shadow will be applied to all.'
    ]
  });

  this.control.propagate.themeAlert = new Alert({
    iconName: 'propagate',
    children: [this.control.propagate.theme.wrap()]
  });

  this.helper = {
    bookmark: {
      display: {
        visual: {
          shadow: {
            size: new Control_helperText({
              text: ['Visual shadow only applies to a Letter or Icon.']
            })
          }
        }
      },
      background: {
        image: new Control_helperText({
          text: ['Background image only supports a direct URL to an image file.']
        }),
        video: new Control_helperText({
          text: ['Background video only supports a direct URL to a video file. Supports MP4 and WebM format.', 'YouTube page URLs can not be used.']
        })
      }
    }
  };

  this.folder = {
    element: {
      list: node('div|class:bookmark-folder-form-list')
    },
    addItem: () => {
      bookmarkData.link.items.push(this.folderItemDefault());
      this.folder.render();
      this.preview.update.assemble(bookmarkData);
    },
    add: new Button({
      text: 'Add bookmark to folder',
      style: ['line'],
      iconName: 'addBookmark',
      func: () => {
        this.folder.addItem();
      }
    }),
    render: () => {
      clearChildNode(this.folder.element.list);

      this.ensureType();

      if (bookmarkData.link.type !== 'folder') {
        this.folder.element.list.appendChild(node('p:Switch this tile to Folder to add nested bookmarks.|class:muted small'));
        return;
      };

      if (bookmarkData.link.items.length === 0) {
        this.folder.element.list.appendChild(node('p:This folder is empty. Add bookmarks below and they will appear as a fan from the tile.|class:muted small'));
      };

      bookmarkData.link.items.forEach((item, i) => {
        const itemName = new Control_text({
          object: item,
          path: 'display.name.text',
          id: 'folder-item-name-' + i,
          value: item.display.name.text,
          placeholder: 'Example',
          labelText: 'Name',
          action: () => {
            this.preview.update.assemble(bookmarkData);
          }
        });

        const itemUrl = new Control_text({
          object: item,
          path: 'url',
          id: 'folder-item-url-' + i,
          value: item.url,
          placeholder: 'https://www.example.com/',
          labelText: 'URL',
          action: () => {
            this.preview.update.assemble(bookmarkData);
          }
        });

        const itemLetter = new Control_text({
          object: item,
          path: 'display.visual.letter.text',
          id: 'folder-item-letter-' + i,
          value: item.display.visual.letter.text,
          placeholder: 'EX',
          labelText: 'Letter',
          action: () => {
            this.preview.update.assemble(bookmarkData);
          }
        });

        const remove = new Button({
          text: 'Remove',
          style: ['line'],
          iconName: 'cross',
          func: () => {
            bookmarkData.link.items.splice(i, 1);
            this.folder.render();
            this.preview.update.assemble(bookmarkData);
          }
        });

        const moveUp = new Button({
          text: 'Move up',
          srOnly: true,
          style: ['line'],
          iconName: 'arrowKeyboardUp',
          func: () => {
            if (i > 0) {
              const movedItem = bookmarkData.link.items.splice(i, 1)[0];
              bookmarkData.link.items.splice(i - 1, 0, movedItem);
              this.folder.render();
              this.preview.update.assemble(bookmarkData);
            };
          }
        });

        const moveDown = new Button({
          text: 'Move down',
          srOnly: true,
          style: ['line'],
          iconName: 'arrowKeyboardDown',
          func: () => {
            if (i < bookmarkData.link.items.length - 1) {
              const movedItem = bookmarkData.link.items.splice(i, 1)[0];
              bookmarkData.link.items.splice(i + 1, 0, movedItem);
              this.folder.render();
              this.preview.update.assemble(bookmarkData);
            };
          }
        });

        this.folder.element.list.appendChild(
          node('div|class:bookmark-folder-form-item', [
            form.wrap({
              children: [
                node('h3:Folder bookmark ' + (i + 1) + '|class:mb-2'),
                itemName.wrap(),
                itemUrl.wrap(),
                itemLetter.wrap(),
                form.group({
                  block: true,
                  children: [
                    moveUp.button,
                    moveDown.button,
                    remove.button
                  ]
                })
              ]
            })
          ])
        );
      });
    }
  };

  this.svgVisual = {
    statusText: () => {
      if (isValidString(bookmarkData.link.display.visual.svg.file)) {
        return bookmarkData.link.display.visual.svg.file;
      };

      return 'No SVG uploaded';
    },
    updateStatus: (text = false) => {
      this.control.bookmark.display.visual.svg.status.update(text || this.svgVisual.statusText());
    },
    clear: () => {
      bookmarkData.link.display.visual.svg.data = '';
      bookmarkData.link.display.visual.svg.file = '';
      this.control.bookmark.display.visual.svg.upload.input.value = '';
      this.svgVisual.updateStatus();
      this.preview.update.assemble(bookmarkData);
      this.disable();
    },
    import: ({
      fileList = false,
      input = false
    } = {}) => {

      if (!fileList || fileList.length < 1) {
        return;
      };

      const reader = new FileReader();

      reader.onload = () => {
        const prepared = prepareSvgDataUrl(reader.result);

        if (!prepared) {
          this.svgVisual.updateStatus('This file is not a valid SVG');

          if (input) {
            input.value = '';
          };

          return;
        };

        bookmarkData.link.display.visual.svg.data = prepared;
        bookmarkData.link.display.visual.svg.file = fileList.item(0).name;

        if (input) {
          input.value = '';
        };

        this.svgVisual.updateStatus();
        this.preview.update.assemble(bookmarkData);
        this.disable();
      };

      reader.readAsText(fileList.item(0));
    }
  };

  this.lottieVisual = {
    statusText: () => {
      if (isValidString(bookmarkData.link.display.visual.lottie.file)) {
        return bookmarkData.link.display.visual.lottie.file;
      };

      return 'No Lottie JSON uploaded';
    },
    updateStatus: (text = false) => {
      this.control.bookmark.display.visual.lottie.status.update(text || this.lottieVisual.statusText());
    },
    clear: () => {
      bookmarkData.link.display.visual.lottie.data = null;
      bookmarkData.link.display.visual.lottie.file = '';
      this.control.bookmark.display.visual.lottie.upload.input.value = '';
      this.lottieVisual.updateStatus();
      this.preview.update.assemble(bookmarkData);
      this.disable();
    },
    import: ({
      fileList = false,
      input = false
    } = {}) => {

      if (!fileList || fileList.length < 1) {
        return;
      };

      const reader = new FileReader();

      reader.onload = (event) => {
        let parsed = false;

        try {
          parsed = JSON.parse(event.target.result);
        } catch (error) {
          this.lottieVisual.updateStatus('Invalid JSON file');

          if (input) {
            input.value = '';
          };

          return;
        };

        if (!isLottieJson(parsed)) {
          this.lottieVisual.updateStatus('This JSON is not a Lottie animation');

          if (input) {
            input.value = '';
          };

          return;
        };

        bookmarkData.link.display.visual.lottie.data = sanitizeLottieJson(parsed);
        bookmarkData.link.display.visual.lottie.file = fileList.item(0).name;

        if (input) {
          input.value = '';
        };

        this.lottieVisual.updateStatus();
        this.preview.update.assemble(bookmarkData);
        this.disable();
      };

      reader.readAsText(fileList.item(0));
    }
  };

  this.control.bookmark.display.visual.svg.upload.input.accept = '.svg,image/svg+xml';

  this.control.bookmark.display.visual.lottie.upload.input.accept = '.json,application/json';

  this.area = {};

  this.area.display = {};

  this.area.display.visual = () => {
    return node('div', [
      form.wrap({
        children: [
          form.indent({
            children: [
              this.control.bookmark.display.visual.animation.wrap(),
              node('hr'),
              this.control.bookmark.display.visual.type.radioSet[0].wrap(),
              form.wrap({
                children: [
                  form.indent({
                    children: [
                      this.control.bookmark.display.visual.letter.text.wrap()
                    ]
                  })
                ]
              }),
              this.control.bookmark.display.visual.type.radioSet[1].wrap(),
              form.wrap({
                children: [
                  form.indent({
                    children: [
                      form.wrap({
                        children: [
                          this.control.bookmark.display.visual.icon.text.label,
                          form.group({
                            block: true,
                            children: [
                              this.control.bookmark.display.visual.icon.text.text,
                              this.control.bookmark.display.visual.icon.preview.groupText,
                              this.control.bookmark.display.visual.icon.remove.button
                            ]
                          })
                        ]
                      })
                    ]
                  })
                ]
              }),
              this.control.bookmark.display.visual.type.radioSet[2].wrap(),
              form.wrap({
                children: [
                  form.indent({
                    children: [
                      this.control.bookmark.display.visual.image.url.wrap()
                    ]
                  })
                ]
              }),
              this.control.bookmark.display.visual.type.radioSet[3].wrap(),
              form.wrap({
                children: [
                  form.indent({
                    children: [
                      form.group({
                        block: true,
                        children: [
                          this.control.bookmark.display.visual.svg.upload.button,
                          this.control.bookmark.display.visual.svg.remove.button
                        ]
                      }),
                      this.control.bookmark.display.visual.svg.status.wrap(),
                      form.wrap({
                        children: [
                          form.indent({
                            children: [
                              form.helper({
                                text: 'Upload an SVG from your computer. It will be stored inside nightTab and recoloured to match bookmark hover colours.'
                              })
                            ]
                          })
                        ]
                      })
                    ]
                  })
                ]
              }),
              this.control.bookmark.display.visual.type.radioSet[4].wrap(),
              form.wrap({
                children: [
                  form.indent({
                    children: [
                      form.group({
                        block: true,
                        children: [
                          this.control.bookmark.display.visual.lottie.upload.button,
                          this.control.bookmark.display.visual.lottie.remove.button
                        ]
                      }),
                      this.control.bookmark.display.visual.lottie.status.wrap(),
                      form.wrap({
                        children: [
                          form.indent({
                            children: [
                              form.helper({
                                text: 'Upload a Lottie JSON animation. It will play one time each time you hover this bookmark.'
                              })
                            ]
                          })
                        ]
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    ]);
  };

  this.area.display.name = () => {
    return node('div', [
      form.wrap({
        children: [
          form.indent({
            children: [
              this.control.bookmark.display.name.text.wrap()
            ]
          })
        ]
      })
    ]);
  };

  this.area.accent = () => {
    return node('div', [
      this.control.bookmark.accent.color.wrap()
    ]);
  };

  this.area.color = () => {
    return node('div', [
      this.control.bookmark.color.color.wrap()
    ]);
  };

  this.area.visual = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h2:Visual & Name|class:mb-2'),
            node('p:Display Letters, Icon, Image and a Name on this Bookmark tile.|class:mb-5')
          ]
        }),
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.bookmark.display.visual.show.wrap(),
                this.collapse.display.visual.collapse(),
                node('hr'),
                this.control.bookmark.display.name.show.wrap(),
                this.collapse.display.name.collapse(),
                node('hr'),
                this.control.propagate.visualAlert.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.address = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h2:Address|class:mb-2'),
            complexNode({ tag: 'p', text: 'Be sure to use the full URL and include <strong>"https://..."</strong>', complexText: true, attr: [{ key: 'class', value: 'mb-5' }] })
          ]
        }),
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.bookmark.url.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.position = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h2:Position|class:mb-2'),
            node('p:The Group to place this Bookmark in.|class:mb-5')
          ]
        }),
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.group.destination.radioSet[0].wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.group.position.group.wrap(),
                        this.control.group.position.item.wrap()
                      ]
                    })
                  ]
                }),
                this.control.group.destination.radioSet[1].wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.control.group.name.wrap(),
                        this.control.group.random.wrap()
                      ]
                    })
                  ]
                })
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.layout = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h2:Layout|class:mb-2'),
            node('p:Change the Visual Element and Name position, scale and orientation.|class:mb-5')
          ]
        }),
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.bookmark.display.visual.size.wrap(),
                this.control.bookmark.display.name.size.wrap(),
                node('hr'),
                this.control.bookmark.display.alignment.wrap(),
                node('hr'),
                form.wrap({
                  children: [
                    this.control.bookmark.display.translate.label
                  ]
                }),
                this.control.bookmark.display.translate.x.wrap(),
                this.control.bookmark.display.translate.y.wrap(),
                this.control.bookmark.display.rotate.wrap(),
                node('hr'),
                this.control.bookmark.display.direction.wrap(),
                node('hr'),
                this.control.bookmark.display.order.wrap(),
                node('hr'),
                this.control.bookmark.display.gutter.wrap(),
                node('hr'),
                this.control.bookmark.shape.wide.wrap(),
                this.control.bookmark.shape.tall.wrap(),
                node('hr'),
                this.control.propagate.layoutAlert.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.theme = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h2:Theme|class:mb-2'),
            node('p:Override the Theme and Accent colour.|class:mb-5')
          ]
        }),
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.bookmark.color.by.wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.collapse.color.collapse(),
                        node('hr'),
                        this.control.bookmark.color.opacity.wrap()
                      ]
                    })
                  ]
                }),
                node('hr'),
                this.control.bookmark.accent.by.wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.collapse.accent.collapse()
                      ]
                    })
                  ]
                }),
                node('hr'),
                this.control.bookmark.background.show.wrap(),
                form.wrap({
                  children: [
                    form.indent({
                      children: [
                        this.collapse.background.collapse()
                      ]
                    })
                  ]
                }),
                node('hr'),
                this.control.bookmark.border.wrap(),
                node('hr'),
                this.control.bookmark.display.visual.shadow.size.wrap(),
                this.helper.bookmark.display.visual.shadow.size.wrap(),
                node('hr'),
                this.control.propagate.themeAlert.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.area.background = () => {
    return node('div', [
      this.control.bookmark.background.type.radioSet[0].wrap(),
      form.wrap({
        children: [
          form.indent({
            children: [
              this.control.bookmark.background.image.url.wrap(),
              this.helper.bookmark.background.image.wrap()
            ]
          })
        ]
      }),
      this.control.bookmark.background.type.radioSet[1].wrap(),
      form.wrap({
        children: [
          form.indent({
            children: [
              this.control.bookmark.background.video.url.wrap(),
              this.helper.bookmark.background.video.wrap()
            ]
          })
        ]
      }),
      form.wrap({
        children: [
          form.indent({
            children: [
              this.control.bookmark.background.opacity.wrap()
            ]
          })
        ]
      })
    ]);
  };

  this.area.folder = () => {
    return form.fieldset({
      children: [
        form.wrap({
          children: [
            node('h2:Type & Folder|class:mb-2'),
            node('p:Choose whether this tile opens one URL or expands into a small bookmark fan.|class:mb-5')
          ]
        }),
        form.wrap({
          children: [
            form.indent({
              children: [
                this.control.bookmark.type.wrap(),
                node('hr'),
                this.control.bookmark.folder.direction.wrap(),
                node('hr'),
                this.folder.element.list,
                this.folder.add.wrap()
              ]
            })
          ]
        })
      ]
    });
  };

  this.collapse = {
    display: {
      visual: new Collapse({
        type: 'checkbox',
        checkbox: this.control.bookmark.display.visual.show,
        target: [{
          content: this.area.display.visual()
        }]
      }),
      name: new Collapse({
        type: 'checkbox',
        checkbox: this.control.bookmark.display.name.show,
        target: [{
          content: this.area.display.name()
        }]
      })
    },
    color: new Collapse({
      type: 'radio',
      radioGroup: this.control.bookmark.color.by,
      target: [{
        id: this.control.bookmark.color.by.radioSet[1].radio.value,
        content: this.area.color()
      }]
    }),
    accent: new Collapse({
      type: 'radio',
      radioGroup: this.control.bookmark.accent.by,
      target: [{
        id: this.control.bookmark.accent.by.radioSet[1].radio.value,
        content: this.area.accent()
      }]
    }),
    background: new Collapse({
      type: 'checkbox',
      checkbox: this.control.bookmark.background.show,
      target: [{
        content: this.area.background()
      }]
    })
  };

  this.tab = new Tab({
    group: [{
      tabText: 'Visual & Name',
      area: this.area.visual(),
      active: true
    }, {
      tabText: 'Folder',
      area: this.area.folder(),
      active: false
    }, {
      tabText: 'Address',
      area: this.area.address(),
      active: false
    }, {
      tabText: 'Position',
      area: this.area.position(),
      active: false
    }, {
      tabText: 'Layout',
      area: this.area.layout(),
      active: false
    }, {
      tabText: 'Theme',
      area: this.area.theme(),
      active: false
    }]
  });

  this.preview = new BookmarkPreview({ bookmarkData: bookmarkData });

  this.disable = () => {

    if (bookmarkData.link.type === 'folder') {
      this.control.bookmark.url.disable();
      this.control.bookmark.folder.direction.enable();
      this.folder.add.enable();
    } else {
      this.control.bookmark.url.enable();
      this.control.bookmark.folder.direction.disable();
      this.folder.add.disable();
    };

    if (bookmarkData.link.display.visual.show) {
      this.control.bookmark.display.visual.type.enable();
      this.control.bookmark.display.visual.letter.text.enable();
      this.control.bookmark.display.visual.icon.text.enable();
      this.control.bookmark.display.visual.icon.preview.enable();
      this.control.bookmark.display.visual.icon.remove.enable();
      this.control.bookmark.display.visual.animation.enable();
      this.control.bookmark.display.visual.image.url.enable();
      this.control.bookmark.display.visual.svg.upload.enable();
      this.control.bookmark.display.visual.svg.status.enable();
      this.control.bookmark.display.visual.svg.remove.enable();
      this.control.bookmark.display.visual.lottie.upload.enable();
      this.control.bookmark.display.visual.lottie.status.enable();
      this.control.bookmark.display.visual.lottie.remove.enable();
      this.control.bookmark.display.visual.size.enable();

      switch (bookmarkData.link.display.visual.type) {
        case 'letter':
          this.control.bookmark.display.visual.letter.text.enable();
          this.control.bookmark.display.visual.icon.text.disable();
          this.control.bookmark.display.visual.icon.preview.disable()
          this.control.bookmark.display.visual.icon.remove.disable();
          this.control.bookmark.display.visual.animation.enable();
          this.control.bookmark.display.visual.image.url.disable();
          this.control.bookmark.display.visual.svg.upload.disable();
          this.control.bookmark.display.visual.svg.status.disable();
          this.control.bookmark.display.visual.svg.remove.disable();
          this.control.bookmark.display.visual.lottie.upload.disable();
          this.control.bookmark.display.visual.lottie.status.disable();
          this.control.bookmark.display.visual.lottie.remove.disable();
          break;

        case 'icon':
          this.control.bookmark.display.visual.letter.text.disable();
          this.control.bookmark.display.visual.icon.text.enable();
          this.control.bookmark.display.visual.icon.preview.enable();
          this.control.bookmark.display.visual.icon.remove.enable();
          this.control.bookmark.display.visual.animation.enable();
          this.control.bookmark.display.visual.image.url.disable();
          this.control.bookmark.display.visual.svg.upload.disable();
          this.control.bookmark.display.visual.svg.status.disable();
          this.control.bookmark.display.visual.svg.remove.disable();
          this.control.bookmark.display.visual.lottie.upload.disable();
          this.control.bookmark.display.visual.lottie.status.disable();
          this.control.bookmark.display.visual.lottie.remove.disable();
          break;

        case 'image':
          this.control.bookmark.display.visual.letter.text.disable();
          this.control.bookmark.display.visual.icon.text.disable();
          this.control.bookmark.display.visual.icon.preview.disable()
          this.control.bookmark.display.visual.icon.remove.disable();
          this.control.bookmark.display.visual.animation.enable();
          this.control.bookmark.display.visual.image.url.enable();
          this.control.bookmark.display.visual.svg.upload.disable();
          this.control.bookmark.display.visual.svg.status.disable();
          this.control.bookmark.display.visual.svg.remove.disable();
          this.control.bookmark.display.visual.lottie.upload.disable();
          this.control.bookmark.display.visual.lottie.status.disable();
          this.control.bookmark.display.visual.lottie.remove.disable();
          break;

        case 'svg':
          this.control.bookmark.display.visual.letter.text.disable();
          this.control.bookmark.display.visual.icon.text.disable();
          this.control.bookmark.display.visual.icon.preview.disable()
          this.control.bookmark.display.visual.icon.remove.disable();
          this.control.bookmark.display.visual.animation.enable();
          this.control.bookmark.display.visual.image.url.disable();
          this.control.bookmark.display.visual.svg.upload.enable();
          this.control.bookmark.display.visual.svg.status.enable();

          if (isValidString(bookmarkData.link.display.visual.svg.data)) {
            this.control.bookmark.display.visual.svg.remove.enable();
          } else {
            this.control.bookmark.display.visual.svg.remove.disable();
          };

          this.control.bookmark.display.visual.lottie.upload.disable();
          this.control.bookmark.display.visual.lottie.status.disable();
          this.control.bookmark.display.visual.lottie.remove.disable();
          break;

        case 'lottie':
          this.control.bookmark.display.visual.letter.text.disable();
          this.control.bookmark.display.visual.icon.text.disable();
          this.control.bookmark.display.visual.icon.preview.disable()
          this.control.bookmark.display.visual.icon.remove.disable();
          this.control.bookmark.display.visual.animation.disable();
          this.control.bookmark.display.visual.image.url.disable();
          this.control.bookmark.display.visual.svg.upload.disable();
          this.control.bookmark.display.visual.svg.status.disable();
          this.control.bookmark.display.visual.svg.remove.disable();
          this.control.bookmark.display.visual.lottie.upload.enable();
          this.control.bookmark.display.visual.lottie.status.enable();

          if (isLottieJson(bookmarkData.link.display.visual.lottie.data)) {
            this.control.bookmark.display.visual.lottie.remove.enable();
          } else {
            this.control.bookmark.display.visual.lottie.remove.disable();
          };

          break;
      };
    } else {
      this.control.bookmark.display.visual.type.disable();
      this.control.bookmark.display.visual.letter.text.disable();
      this.control.bookmark.display.visual.icon.text.disable();
      this.control.bookmark.display.visual.icon.preview.disable();
      this.control.bookmark.display.visual.icon.remove.disable();
      this.control.bookmark.display.visual.animation.disable();
      this.control.bookmark.display.visual.image.url.disable();
      this.control.bookmark.display.visual.svg.upload.disable();
      this.control.bookmark.display.visual.svg.status.disable();
      this.control.bookmark.display.visual.svg.remove.disable();
      this.control.bookmark.display.visual.lottie.upload.disable();
      this.control.bookmark.display.visual.lottie.status.disable();
      this.control.bookmark.display.visual.lottie.remove.disable();
      this.control.bookmark.display.visual.size.disable();
    };

    if (bookmarkData.link.display.name.show) {
      this.control.bookmark.display.name.text.enable();
      this.control.bookmark.display.name.size.enable();
    } else {
      this.control.bookmark.display.name.text.disable();
      this.control.bookmark.display.name.size.disable();
    };

    if (bookmarkData.link.display.visual.show || bookmarkData.link.display.name.show) {
      this.control.bookmark.display.translate.label.classList.remove('disabled');
      this.control.bookmark.display.translate.x.enable();
      this.control.bookmark.display.translate.y.enable();
      this.control.bookmark.display.rotate.enable();
      this.control.bookmark.display.alignment.enable();
    } else {
      this.control.bookmark.display.translate.label.classList.add('disabled');
      this.control.bookmark.display.translate.x.disable();
      this.control.bookmark.display.translate.y.disable();
      this.control.bookmark.display.rotate.disable();
      this.control.bookmark.display.alignment.disable();
    };

    if (bookmarkData.link.display.visual.show && bookmarkData.link.display.name.show) {
      this.control.bookmark.display.direction.enable();
      this.control.bookmark.display.order.enable();
      this.control.bookmark.display.gutter.enable();
    } else {
      this.control.bookmark.display.direction.disable();
      this.control.bookmark.display.order.disable();
      this.control.bookmark.display.gutter.disable();
    };

    switch (bookmarkData.link.display.visual.type) {
      case 'letter':
      case 'icon':
        this.control.bookmark.display.visual.shadow.size.enable();
        this.helper.bookmark.display.visual.shadow.size.enable();
        break;

      case 'image':
      case 'svg':
      case 'lottie':
        this.control.bookmark.display.visual.shadow.size.disable();
        this.helper.bookmark.display.visual.shadow.size.disable();
        break;
    };

    switch (bookmarkData.link.color.by) {
      case 'theme':
        this.control.bookmark.color.color.disable();
        break;

      case 'custom':
        this.control.bookmark.color.color.enable();
        break;
    };

    switch (bookmarkData.link.accent.by) {
      case 'theme':
        this.control.bookmark.accent.color.disable();
        break;

      case 'custom':
        this.control.bookmark.accent.color.enable();
        break;
    };

    if (bookmarkData.link.background.show) {
      this.control.bookmark.background.type.enable();
      this.control.bookmark.background.opacity.enable();

      switch (bookmarkData.link.background.type) {
        case 'image':
          this.control.bookmark.background.image.url.enable();
          this.helper.bookmark.background.image.enable();
          this.control.bookmark.background.video.url.disable();
          this.helper.bookmark.background.video.disable();
          break;

        case 'video':
          this.control.bookmark.background.image.url.disable();
          this.helper.bookmark.background.image.disable();
          this.control.bookmark.background.video.url.enable();
          this.helper.bookmark.background.video.enable();
          break;
      };
    } else {
      this.control.bookmark.background.type.disable();
      this.control.bookmark.background.image.url.disable();
      this.helper.bookmark.background.image.disable();
      this.control.bookmark.background.video.url.disable();
      this.helper.bookmark.background.video.disable();
      this.control.bookmark.background.opacity.disable();
    };

    switch (bookmarkData.group.destination) {
      case 'existing':
        this.control.group.position.group.enable();
        this.control.group.position.item.enable();
        this.control.group.name.disable();
        this.control.group.random.disable();
        break;

      case 'new':
        this.control.group.position.group.disable();
        this.control.group.position.item.disable();
        this.control.group.name.enable();
        this.control.group.random.enable();
        break;
    };

    if (!bookmark.all.length > 0) {
      this.control.group.destination.radioSet[0].radio.disable();
    } else {
      this.control.group.destination.radioSet[0].radio.enable();
    };

  };

  this.update = () => {

    this.control.bookmark.type.update();

    this.control.bookmark.folder.direction.update();

    this.control.bookmark.display.visual.show.update();

    this.control.bookmark.display.visual.type.update();

    this.control.bookmark.display.visual.animation.update();

    this.control.bookmark.display.visual.letter.text.update();

    this.control.bookmark.display.visual.icon.text.update();

    if (isValidString(bookmarkData.link.display.visual.icon.prefix) && isValidString(bookmarkData.link.display.visual.icon.name)) {
      this.control.bookmark.display.visual.icon.preview.update(node('span|class:bookmark-form-icon ' + bookmarkData.link.display.visual.icon.prefix + ' fa-' + bookmarkData.link.display.visual.icon.name));
    } else {
      this.control.bookmark.display.visual.icon.preview.update();
    };

    this.control.bookmark.display.visual.image.url.update();

    this.svgVisual.updateStatus();

    this.lottieVisual.updateStatus();

    this.control.bookmark.display.name.show.update();

    this.control.bookmark.display.name.text.update();

    this.control.bookmark.url.update();

    this.folder.render();

  };

  this.assemble = () => {

    this.element.main.appendChild(this.tab.tab());

    this.element.aside.appendChild(this.preview.preview());

    this.element.form.appendChild(this.element.main);

    this.element.form.appendChild(this.element.aside);

    this.bind();

  };

  this.bind = () => {

    this.element.form.addEventListener('keydown', (event) => {

      if (event.keyCode == 13) { event.preventDefault(); return false; };

    });

  };

  this.suggest = new Suggest({
    input: this.control.bookmark.display.visual.icon.text.text,
    widthElement: this.element.main,
    type: 'fontawesomeIcon',

    postFocus: this.control.bookmark.display.visual.icon.preview.groupText,
    action: (suggestData) => {

      bookmarkData.link.display.visual.icon.label = suggestData.label;
      bookmarkData.link.display.visual.icon.name = suggestData.name;

      if (suggestData.styles.includes('solid')) {
        bookmarkData.link.display.visual.icon.prefix = 'fas';
      } else if (suggestData.styles.includes('brands')) {
        bookmarkData.link.display.visual.icon.prefix = 'fab';
      };

      this.preview.update.assemble(bookmarkData);
      this.update();

    }
  });

  this.form = () => {

    return this.element.form;

  };

  this.assemble();

  this.disable();

  this.update();

};
