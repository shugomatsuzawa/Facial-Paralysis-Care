import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Platform, Pressable, useColorScheme, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenScrollView from '../components/ScreenScrollView';
import { useTheme, ActivityIndicator, Card, List, Button, Text, Badge } from 'react-native-paper';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { CalendarList, LocaleConfig } from 'react-native-calendars';
import AdventureImage from '../components/AdventureImage';

LocaleConfig.locales['jp'] = {
  monthNames: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  monthNamesShort: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  dayNames: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
  dayNamesShort: ['日', '月', '火', '水', '木', '金', '土'],
  today: "今日"
};
LocaleConfig.defaultLocale = 'jp';

const HomeScreen = ({ navigation }) => {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const calendarWidth = window.width - insets.left - insets.right;
  const colorScheme = useColorScheme();
  const isFocused = useIsFocused();
  const theme = useTheme();
  const db = useSQLiteContext();
  const [items, setItems] = useState([]);
  const today = new Date().toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit",}).split("/").join("-");
  // console.debug(today)

  const [calendarKey, setCalendarKey] = useState(0);
  const [calendarVisibility, setCalendarVisibility] = useState(true);
  const calendarReloadTimer = useRef(null);
  const reloadCalendar = useCallback(() => {
    clearTimeout(calendarReloadTimer.current);
    setCalendarVisibility(false);
    calendarReloadTimer.current = setTimeout(() => {
      setCalendarKey(key => key + 1);
      setCalendarVisibility(true);
    },100);
  }, []);

  useEffect(() => () => clearTimeout(calendarReloadTimer.current), []);

  useEffect(() => {
    reloadCalendar();
  }, [calendarWidth, window.height, reloadCalendar]);

  useEffect(() => {
    if (Platform.OS !== 'ios') reloadCalendar();
  }, [colorScheme, reloadCalendar]);

  useFocusEffect(
    React.useCallback(() => {
      (async () => {
        try {
          // 実行したいSQL
          const rows = await db.getAllAsync(`
            SELECT
              *
            FROM
              (
                SELECT
                  rowid AS id,
                  strftime('%Y-%m-%d', created_at, 'unixepoch', 'localtime') AS date_string,
                  ansei + hitai + karui_heigan + tsuyoi_heigan + katame + biyoku + hoho + eee + kuchibue + henoji AS score,
                  row_number() over (
                    PARTITION BY date(created_at, 'unixepoch', 'localtime')
                    ORDER BY ansei + hitai + karui_heigan + tsuyoi_heigan + katame + biyoku + hoho + eee + kuchibue + henoji DESC
                  ) date_id
                FROM
                health_data
              ) with_date_id
            WHERE
              date_id = 1;
          `, []);
          setItems(rows);
        } catch (e) {
          console.warn('SELECT TABLE Failed.', e);
          setItems([]);
        }
      })();

    }, [db])
  );

  return (
    <ScreenScrollView style={[styles.container, {backgroundColor: theme.colors.dynamic.background}]} contentInsetAdjustmentBehavior="automatic">
      <View style={{backgroundColor: theme.colors.dynamic.surface}}>
        {isFocused === false ?
          <View style={styles.calendarLoadingContainer}>
            <ActivityIndicator animating={true} color={theme.colors.dynamic.primary} />
          </View>
        : calendarVisibility ?
          <CalendarList
            current={today}
            key={calendarKey}
            monthFormat={'yyyy年 M月'}
            staticHeader
            calendarHeight={400}
            calendarWidth={calendarWidth}
            horizontal={true}
            pagingEnabled={true}
            maxDate={today}
            style = {{ backgroundColor: theme.colors.dynamic.surface }}
            dayComponent={({date, state}) => {
              const item = items.find((v) => v.date_string === date.dateString);
              if (item) {
                return (
                  <Pressable onPress={() => navigation.navigate('DataDetail',{ id: item.id, })} style={styles.calendarDayInner}>
                    <Text style={state === 'disabled' ? {color: theme.colors.dynamic.onSurfaceDisabled} : ''}>{date.day}</Text>
                    <Badge style={[styles.calendarDayBadge, item.score >= 40 ? {backgroundColor: theme.colors.badgeGold, color: theme.colors.dynamic.onBadgeGold} : item.score >= 20 ? {backgroundColor: theme.colors.badgeSilver, color: theme.colors.dynamic.onBadgeSilver} : {backgroundColor: theme.colors.dynamic.primary, color: theme.colors.dynamic.onPrimary}, state === 'today' ? [styles.calendarDayBadgeBorder, {borderColor: theme.colors.dynamic.onSurface}] : '']}>{JSON.stringify(item.score)}</Badge>
                    {/* <Text>{JSON.stringify(state)}</Text> */}
                  </Pressable>
                );
              } else {
                return (
                  <View style={styles.calendarDayInner}>
                    <Text style={state === 'disabled' ? {color: theme.colors.dynamic.onSurfaceDisabled} : ''}>{date.day}</Text>
                    <Badge style={[styles.calendarDayBadge, {backgroundColor: theme.colors.dynamic.surfaceDisabled}, state === 'today' ? [styles.calendarDayBadgeBorder, {borderColor: theme.colors.dynamic.onSurface}] : '']} />
                    {/* <Text>{JSON.stringify(state)}</Text> */}
                  </View>
                );
              }
            }}
            theme={{
              calendarBackground: theme.colors.dynamic.surface,
              textSectionTitleColor: theme.colors.dynamic.onSurface,
              textSectionTitleDisabledColor: theme.colors.dynamic.onSurfaceDisabled,
              monthTextColor: theme.colors.dynamic.onSurface,
              arrowColor: theme.colors.dynamic.primary,
              'stylesheet.calendar.header': {
                week: {
                  marginTop: 16,
                  marginBottom: 10,
                  flexDirection: 'row',
                  justifyContent: 'space-around',
                  borderBottomWidth: 1,
                  borderBottomColor: theme.colors.dynamic.outlineVariant,
                }
              },
              'stylesheet.calendar.main': {
                dayContainer: {
                  flex: 1,
                  alignItems: 'center',
                },
                emptyDayContainer: {
                  flex: 1,
                },
              }
            }}
          />
        :
          <View style={styles.calendarLoadingContainer}>
            <ActivityIndicator animating={true} color={theme.colors.dynamic.primary} />
          </View>
        }
        <View style={styles.calendarButtons}>
          <Button onPress={reloadCalendar}>今日</Button>
          <Button onPress={() => navigation.navigate('Data')}>全てのデータを表示</Button>
        </View>
      </View>
      <View style={styles.sectionContainer}>
        <List.Section style={[styles.roundedList, {backgroundColor: theme.colors.dynamic.surface}]}>
          <List.Item title="今日のテスト" onPress={() => navigation.navigate('Diagnose01')} left={() => <List.Icon icon="stethoscope" color={theme.colors.dynamic.secondary} />} right={() => <List.Icon icon="chevron-right" color={theme.colors.dynamic.onSurfaceDisabled} />} style={[styles.iconList, styles.bb1, {borderBottomColor: theme.colors.dynamic.outlineVariant}]} />
          <List.Item title="練習モード（記録なし）" onPress={() => navigation.navigate('Training01')} left={() => <List.Icon icon="dumbbell" color={theme.colors.dynamic.tertiary} />} right={() => <List.Icon icon="chevron-right" color={theme.colors.dynamic.onSurfaceDisabled} />} style={styles.iconList} />
        </List.Section>
        <Card onPress={() => navigation.navigate('About')} style={[styles.mt10, {backgroundColor: theme.colors.primaryContainer}]}>
          <Card.Content style={styles.mt10}>
            <Text variant="titleLarge">はじめに</Text>
            <Text variant="bodyMedium">アプリの詳細情報と、顔面神経麻痺という病気について学びます。</Text>
          </Card.Content>
          <Card.Content style={styles.cardCover}>
            <AdventureImage style={{width: '100%', height: 180, objectFit: 'contain',}} />
          </Card.Content>
        </Card>
      </View>
      <StatusBar style="auto" />
    </ScreenScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionContainer: {
    marginVertical: 16,
    marginHorizontal: 16,
  },
  calendarDayInner: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  calendarDayBadge: {
    alignSelf: 'auto',
  },
  calendarDayBadgeBorder: {
    borderWidth: 3,
    lineHeight: 14,
    paddingHorizontal: 0.
  },
  calendarButtons: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  calendarLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    height: 400
  },
  roundedList: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  iconList: {
    paddingHorizontal: 16,
  },
  cardCover: {
    marginTop: 10,
    paddingBottom: 0,
  },
  mt10: {
    marginTop: 10,
  },
  bb1: {
    borderBottomWidth: 1,
  },
});

export default HomeScreen;
